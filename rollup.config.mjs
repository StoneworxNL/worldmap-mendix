// Custom additions to the pluggable-widgets-tools Rollup configuration (passed in as `configDefaultConfig`).
//
// react-svg-worldmap 3 loads some of its map data on demand, with `import("./map-assets/<file>.cjs")`:
// - countries-detailed.cjs: the whole world's borders, simplified, drawn from a zoom level of 2 (about 1.1 MB). It
//   lists one more file per country, countries-fine/<code>.cjs, with that country at full detail, which the library
//   loads for the countries in view from zoom 16 (together about 5 MB, of which a user loads only a few countries).
// - water.cjs: the names of oceans and seas and the largest lakes (about 350 kB), for "Oceans, seas and lakes".
// The tools bundle each widget into a single file, so Rollup can't split these files into chunks of their own, and
// inlining them would make every page with a map download all of it, zoomed in or not. Instead, the widget ships each
// file as a JSON asset next to its JavaScript and fetches it when the library asks for it. Studio Pro's design-mode
// preview never zooms, so there the imports are never resolved. The build fails if the library imports a file this
// config doesn't know, or if any of the data ends up in the widget's JavaScript.
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
// The package's "exports" hide package.json, so find the package folder from its entry (dist/index.cjs).
const libraryRoot = dirname(dirname(require.resolve("react-svg-worldmap")));
const libraryVersion = JSON.parse(readFileSync(join(libraryRoot, "package.json"), "utf8")).version;
const mapAssetsDir = join(libraryRoot, "dist/map-assets");
const lazyImport = /import\(\s*["']\.\/map-assets\/([\w-]+)\.cjs["']\s*\)/g;
const knownFiles = ["countries-detailed", "water"];

// The library version is part of the folder name, so browsers don't keep using cached data after an upgrade.
const assetDir = `map-${libraryVersion}`;

// "module.exports = {...};" (after a comment header) -> the JSON text. Fails the build if the format changes.
function readExportedJson(file) {
    const source = readFileSync(join(mapAssetsDir, file), "utf8");
    const line = source.split("\n").find(text => text.startsWith("module.exports = {"));
    if (!line) {
        throw new Error(`react-svg-worldmap: ${file} no longer starts with "module.exports = {...}".`);
    }
    const json = line.slice("module.exports = ".length).replace(/;\s*$/, "");
    JSON.parse(json);
    return json;
}

// countries-detailed.cjs ends with "module.exports.fineLoaders = { "US": () => import("./countries-fine/US.cjs"), ...}".
function readFineCountryCodes() {
    const source = readFileSync(join(mapAssetsDir, "countries-detailed.cjs"), "utf8");
    const codes = [...source.matchAll(/"(\w+)":\s*\(\)\s*=>\s*import\("\.\/countries-fine\/\1\.cjs"\)/g)].map(
        match => match[1]
    );
    if (codes.length === 0 || !codes.every(code => existsSync(join(mapAssetsDir, `countries-fine/${code}.cjs`)))) {
        throw new Error("react-svg-worldmap: countries-detailed.cjs no longer lists its countries-fine files.");
    }
    return codes;
}

const loaderName = "__worldMapAsset";

/**
 * @param {"es" | "amd" | "preview"} target
 * @param {string} webDir the assets folder's path from the app's root URL, as the tools' own asset plugin writes it
 */
function mapAssets(target, webDir) {
    const fineCodes = readFineCountryCodes();
    // `mx.remoteUrl` is the app's root URL. Mendix page URLs (/p/...) make a plain relative URL resolve wrongly.
    const loader =
        target === "preview"
            ? `var ${loaderName} = function () { return Promise.reject(new Error("World Map data is not available ` +
              `in the Studio Pro preview.")); };\n`
            : `var ${loaderName} = function (name) { return fetch(((typeof mx !== "undefined" && mx.remoteUrl) || ` +
              `"/") + ${JSON.stringify(webDir + "/")} + name + ".json").then(function (response) { if ` +
              `(!response.ok) throw new Error("World Map: " + response.status + " loading " + name); return ` +
              `response.json(); }); };\n`;
    // The library reads `fineLoaders` from countries-detailed.cjs; JSON can't hold functions, so add them back.
    const fineLoaders =
        `(function () { var loaders = {}; ${JSON.stringify(fineCodes)}.forEach(function (code) { loaders[code] = ` +
        `function () { return ${loaderName}("countries-fine/" + code); }; }); return loaders; })()`;
    const replacement = {
        "countries-detailed":
            `${loaderName}("countries-detailed").then(function (topology) { topology.fineLoaders = ` +
            `${fineLoaders}; return topology; })`,
        water: `${loaderName}("water")`
    };
    return {
        name: "worldmap-map-assets",
        transform(code, id) {
            if (!id.replace(/\\/g, "/").includes("/react-svg-worldmap/dist/") || !code.includes("./map-assets/")) {
                return null;
            }
            const found = new Set();
            const transformed = code.replace(lazyImport, (_match, file) => {
                if (!replacement[file]) {
                    this.error(
                        `react-svg-worldmap imports ./map-assets/${file}.cjs, which rollup.config.mjs doesn't know.`
                    );
                }
                found.add(file);
                return replacement[file];
            });
            const missing = knownFiles.filter(file => !found.has(file));
            if (missing.length > 0) {
                this.error(`react-svg-worldmap no longer imports ./map-assets/${missing.join(", ")}.cjs.`);
            }
            return { code: loader + transformed, map: null };
        },
        generateBundle(_options, bundle) {
            // Check the output, not just the transform (which Rollup may skip for cached modules in watch mode).
            const chunks = Object.values(bundle).filter(chunk => chunk.type === "chunk");
            const inlined = chunks.some(chunk => Object.keys(chunk.modules).some(id => id.includes("map-assets")));
            // A string the loader leaves in the output (names don't survive minification), to check that the imports
            // really were replaced. The transform has already checked that it found every known import.
            const marker = target === "preview" ? "not available in the Studio Pro preview" : `${webDir}/`;
            const loaderFound = chunks.some(chunk => chunk.code.includes(marker));
            if (!loaderFound || inlined) {
                this.error(
                    "react-svg-worldmap's lazily loaded map data (map-assets) wasn't replaced by fetches. Update " +
                        "rollup.config.mjs, or megabytes of borders end up in the widget's JavaScript."
                );
            }
            if (target === "preview") {
                return;
            }
            const emit = (name, file) =>
                this.emitFile({
                    type: "asset",
                    fileName: `assets/${assetDir}/${name}.json`,
                    source: readExportedJson(file)
                });
            emit("countries-detailed", "countries-detailed.cjs");
            emit("water", "water.cjs");
            for (const code of fineCodes) {
                emit(`countries-fine/${code}`, `countries-fine/${code}.cjs`);
            }
        }
    };
}

export default args =>
    args.configDefaultConfig.map(config => {
        const file = config.output.file.replace(/\\/g, "/");
        // dist/tmp/widgets/stoneworx/worldmap/WorldMap.(m)js -> stoneworx/worldmap
        const widgetDir = file.slice(
            file.indexOf("/dist/tmp/widgets/") + "/dist/tmp/widgets/".length,
            file.lastIndexOf("/")
        );
        let target;
        if (file.endsWith(".editorPreview.js")) {
            target = "preview";
        } else if (file.endsWith(".mjs")) {
            target = "es";
        } else if (!file.endsWith(".editorConfig.js")) {
            target = "amd";
        }
        if (!target) {
            return config;
        }
        // Same public paths as the tools' asset plugin: "dist/..." for the React client, "widgets/..." for Dojo.
        const webDir = `${target === "es" ? "dist" : "widgets"}/${widgetDir}/assets/${assetDir}`;
        return { ...config, plugins: [mapAssets(target, webDir), ...config.plugins] };
    });

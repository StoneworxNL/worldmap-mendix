// Checks the props the widget hands to react-svg-worldmap, for settings whose effect Jest can't observe in the
// rendered map (the library loads the detailed borders with import(), which Jest doesn't support in node_modules).
import { big, item, listAttribute, listValue, numberFormatter, stubResizeObserver } from "./mendixMocks";
import { fireEvent, render } from "@testing-library/react";
import { WorldMap } from "../WorldMap";

jest.mock("react-svg-worldmap", () => {
    const actual = jest.requireActual("react-svg-worldmap");
    const MockWorldMap = jest.fn(() => null);
    return {
        ...actual,
        __esModule: true,
        default: MockWorldMap,
        preloadDetailedCountryGeometry: jest.fn(() => Promise.resolve())
    };
});

const library = jest.requireMock("react-svg-worldmap");

beforeAll(stubResizeObserver);
beforeEach(() => jest.clearAllMocks());

function renderMap(props = {}) {
    return render(
        <WorldMap
            countryList={listValue([item("1")])}
            countryISO={listAttribute({ 1: "BR" })}
            countryValue={listAttribute({ 1: big(300) }, numberFormatter())}
            sizeEnum="sm"
            zoomEnabled
            zoomMaxScale={8}
            zoomShowControls
            showCountryLabels
            {...props}
        />
    );
}

const lastProps = () => library.default.mock.calls.at(-1)[0];

describe("WorldMap props", () => {
    it("passes Detailed borders and its zoom level to the library", () => {
        renderMap({ detailedBorders: true, detailedBordersMinScale: 3 });
        expect(lastProps().zoom).toMatchObject({ detailedGeometry: true, detailedGeometryMinScale: 3 });

        renderMap({ detailedBorders: false, detailedBordersMinScale: 3 });
        expect(lastProps().zoom).toMatchObject({ detailedGeometry: false });
    });

    it("clamps the zoom levels for detailed borders and regions to 1 through the maximum zoom", () => {
        renderMap({ zoomMaxScale: 4, detailedBorders: true, detailedBordersMinScale: 9, regionMinScale: 0 });

        expect(lastProps().zoom).toMatchObject({ maxScale: 4, detailedGeometryMinScale: 4, regionDetailMinScale: 1 });
    });

    it("preloads the detailed borders when the pointer enters a zoomable map, unless they are off", () => {
        const { container } = renderMap({ detailedBorders: true });
        fireEvent.pointerEnter(container.firstChild);
        expect(library.preloadDetailedCountryGeometry).toHaveBeenCalledTimes(1);

        const off = renderMap({ detailedBorders: false });
        fireEvent.pointerEnter(off.container.firstChild);
        expect(library.preloadDetailedCountryGeometry).toHaveBeenCalledTimes(1);
    });

    it("passes the Atlas theme only when Theme is Atlas", () => {
        renderMap({ theme: "atlas" });
        expect(lastProps().theme).toBe("atlas");

        renderMap({ theme: "atlasLight" });
        expect(lastProps().theme).toBe("atlasLight");

        renderMap({ theme: "default" });
        expect(lastProps().theme).toBeUndefined();
    });

    it("leaves Antarctica out unless Antarctica is on, as before react-svg-worldmap 3", () => {
        renderMap();
        expect(lastProps().showAntarctica).toBe(false);

        renderMap({ showAntarctica: true });
        expect(lastProps().showAntarctica).toBe(true);
    });

    it("maps Data list to the library's dataList", () => {
        for (const [dataList, expected] of [
            ["none", false],
            ["hidden", true],
            ["visible", "visible"],
            [undefined, false]
        ]) {
            renderMap({ dataList });
            expect(lastProps().dataList).toBe(expected);
        }
    });

    it("passes the label, water and pin zoom options, with defaults for empty or unknown values", () => {
        renderMap({
            countryLabelFormat: "auto",
            showWater: true,
            waterLabelColor: "#123456",
            regionsEnabled: true,
            regionUrl: "regions/{code}.json",
            showRegionLabels: true,
            regionLabelFormat: "short",
            regionLabelColor: "#654321",
            pinMinSize: 30,
            pinCaptionMinScale: 4,
            keepOverlappingPins: true
        });
        expect(lastProps().zoom).toMatchObject({
            countryLabelFormat: "auto",
            showWater: true,
            showRegionLabels: true,
            regionLabelFormat: "short",
            pinMinSize: 0.3,
            pinCaptionMinScale: 4,
            keepOverlappingPins: true
        });
        expect(lastProps()).toMatchObject({ waterLabelColor: "#123456", regionLabelColor: "#654321" });

        // Region names need regions; sizes and zoom levels are clamped.
        renderMap({ countryLabelFormat: "bogus", showRegionLabels: true, pinMinSize: 0, pinCaptionMinScale: 99 });
        expect(lastProps().zoom).toMatchObject({
            countryLabelFormat: "long",
            showWater: false,
            showRegionLabels: false,
            regionLabelFormat: "auto",
            pinMinSize: 0.1,
            pinCaptionMinScale: 8,
            keepOverlappingPins: false
        });
        expect(lastProps().waterLabelColor).toBeUndefined();
    });

    it("gives each pin its own color, shape and tooltip when set", () => {
        const expression = valuesById => ({ get: ({ id }) => ({ value: valuesById[id] }) });
        renderMap({
            pinList: listValue([item("a"), item("b")]),
            pinLatitude: listAttribute({ a: big(52.37), b: big(-23.55) }),
            pinLongitude: listAttribute({ a: big(4.9), b: big(-46.63) }),
            pinCaption: expression({ a: "Amsterdam", b: "São Paulo" }),
            pinItemColor: expression({ a: "#1d4ed8", b: " " }),
            pinShape: expression({ a: "Square", b: "star" }),
            pinTooltip: expression({ a: "Head office", b: undefined })
        });

        expect(lastProps().pins).toEqual([
            {
                id: "a",
                coordinates: [4.9, 52.37],
                caption: "Amsterdam",
                color: "#1d4ed8",
                shape: "square",
                tooltip: "Head office"
            },
            { id: "b", coordinates: [-46.63, -23.55], caption: "São Paulo" }
        ]);
    });

    it("turns on regions only with zoom, Regions and a Region data URL", () => {
        renderMap({ regionsEnabled: true, regionUrl: "regions/{code}.json" });
        expect(lastProps()).toMatchObject({ detailLevel: "regions" });
        expect(lastProps().detailProvider.supports("NL")).toBe(true);

        renderMap({ regionsEnabled: true, regionUrl: " " });
        expect(lastProps().detailLevel).toBeUndefined();

        renderMap({ zoomEnabled: false, regionsEnabled: true, regionUrl: "regions/{code}.json" });
        expect(lastProps().detailLevel).toBeUndefined();
    });

    it("keeps the same region provider across renders, so countries aren't loaded again", () => {
        const { rerender } = renderMap({ regionsEnabled: true, regionUrl: "regions/{code}.json" });
        const provider = lastProps().detailProvider;

        rerender(
            <WorldMap
                countryList={listValue([item("1")])}
                countryISO={listAttribute({ 1: "BR" })}
                countryValue={listAttribute({ 1: big(5) }, numberFormatter())}
                sizeEnum="sm"
                zoomEnabled
                zoomMaxScale={8}
                zoomShowControls
                showCountryLabels
                regionsEnabled
                regionUrl="regions/{code}.json"
            />
        );

        expect(lastProps().detailProvider).toBe(provider);
    });
});

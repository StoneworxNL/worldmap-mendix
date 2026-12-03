import WorldMap, { preloadDetailedCountryGeometry, regions } from "react-svg-worldmap";
import { createRegionProvider, parseCountryCodes } from "./regionProvider";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import classNames from "classnames";
import { createStatusQueue } from "./statusQueue";

// Mendix returns Integer/Long/Decimal values as Big.js objects. The map needs plain numbers to scale its shading.
const toMapValue = value => (typeof value?.toNumber === "function" ? value.toNumber() : value);

// The ISO codes the map can draw. Values for other codes would only stretch the shading range.
const mapIsoCodes = new Set(regions.map(region => region.code));

const isEmpty = value => value == null || (typeof value === "string" && value.trim() === "");

// The range Studio Pro allows for Maximum zoom (see check() in WorldMap.editorConfig.js). Below 2 there's nothing to
// zoom; far above 20 users can zoom into a single pixel.
const MIN_ZOOM = 2;
const MAX_ZOOM = 20;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Enumeration values Studio Pro offers, mapped to the library's; anything else falls back to the library's default.
const themes = new Set(["atlas", "atlasLight"]);
const labelFormats = new Set(["auto", "long", "short"]);
const pinShapes = new Set(["pin", "square", "diamond"]);
const dataLists = { hidden: true, visible: "visible" };

const textOrUndefined = value => (isEmpty(value) ? undefined : String(value).trim());

export function WorldMapComponent({
    className,
    style,
    countryList,
    countryISO,
    countryValue,
    valueSuffix,
    sizeEnum,
    color,
    onClickAction,
    zoomEnabled,
    zoomMaxScale,
    zoomShowControls,
    showCountryLabels,
    labelColor,
    detailedBorders,
    detailedBordersMinScale,
    theme,
    regionsEnabled,
    regionMinScale,
    regionUrl,
    regionCountries,
    regionNameProperty,
    onRegionStatusChange,
    pinList,
    pinLatitude,
    pinLongitude,
    pinCaption,
    pinColor,
    showAntarctica,
    dataList,
    countryLabelFormat,
    showWater,
    waterLabelColor,
    showRegionLabels,
    regionShortNameProperty,
    regionLabelFormat,
    regionLabelColor,
    pinItemColor,
    pinShape,
    pinTooltip,
    pinMinSize,
    pinCaptionMinScale,
    keepOverlappingPins
}) {
    // Mendix's own number formatter (user's locale), with thousands separators, which Mendix leaves off by default.
    const numberFormatter = useMemo(() => {
        const formatter = countryValue?.formatter;
        return formatter?.type === "number"
            ? formatter.withConfig({ ...formatter.config, groupDigits: true })
            : undefined;
    }, [countryValue]);

    // While the list reloads, Mendix keeps the previous items, so the map doesn't flash empty.
    // Items without a value or with an ISO code the map doesn't know are skipped: they can't be drawn and would skew
    // the shading. If an ISO code occurs more than once, the last item with a value wins.
    const { countries, labels } = useMemo(() => {
        const valuesByIso = new Map();
        const formattedValues = {};
        for (const item of countryList?.items ?? []) {
            const iso = countryISO.get(item).value?.trim().toUpperCase();
            const attribute = countryValue.get(item);
            if (!mapIsoCodes.has(iso) || isEmpty(attribute.value)) {
                continue;
            }
            valuesByIso.set(iso, toMapValue(attribute.value));
            formattedValues[iso] = numberFormatter ? numberFormatter.format(attribute.value) : attribute.displayValue;
        }
        const data = Array.from(valuesByIso, ([country, value]) => ({ country, value }));
        return { countries: data, labels: formattedValues };
    }, [countryList, countryISO, countryValue, numberFormatter]);

    // Zoom is opt-in; false keeps the map as it was before zoom existed. Maximum zoom is clamped to MIN_ZOOM-MAX_ZOOM,
    // and the zoom levels for detailed borders and regions to 1-maximum zoom.
    const zoom = useMemo(() => {
        if (!zoomEnabled) {
            return false;
        }
        const maxScale = clamp(zoomMaxScale, MIN_ZOOM, MAX_ZOOM);
        return {
            maxScale,
            showControls: zoomShowControls !== false,
            showCountryLabels: showCountryLabels !== false,
            countryLabelFormat: labelFormats.has(countryLabelFormat) ? countryLabelFormat : "long",
            showWater: showWater === true,
            detailedGeometry: detailedBorders !== false,
            detailedGeometryMinScale: clamp(detailedBordersMinScale ?? 2, 1, maxScale),
            regionDetailMinScale: clamp(regionMinScale ?? 4, 1, maxScale),
            showRegionLabels: regionsEnabled === true && showRegionLabels === true,
            regionLabelFormat: labelFormats.has(regionLabelFormat) ? regionLabelFormat : "auto",
            // Studio Pro asks for a percentage (10-100); the library for a share (0.1-1).
            pinMinSize: clamp(pinMinSize ?? 100, 10, 100) / 100,
            pinCaptionMinScale: clamp(pinCaptionMinScale ?? 1, 1, maxScale),
            keepOverlappingPins: keepOverlappingPins === true
        };
    }, [
        zoomEnabled,
        zoomMaxScale,
        zoomShowControls,
        showCountryLabels,
        countryLabelFormat,
        showWater,
        detailedBorders,
        detailedBordersMinScale,
        regionMinScale,
        regionsEnabled,
        showRegionLabels,
        regionLabelFormat,
        pinMinSize,
        pinCaptionMinScale,
        keepOverlappingPins
    ]);

    // Regions need zoom and a URL. The provider is rebuilt only when its settings change: a new provider makes the map
    // load every country's regions again.
    const regionProvider = useMemo(
        () =>
            zoomEnabled && regionsEnabled && regionUrl?.trim()
                ? createRegionProvider({
                      urlTemplate: regionUrl,
                      countryCodes: parseCountryCodes(regionCountries),
                      nameProperty: regionNameProperty?.trim(),
                      shortNameProperty: regionShortNameProperty?.trim() || undefined
                  })
                : undefined,
        [zoomEnabled, regionsEnabled, regionUrl, regionCountries, regionNameProperty, regionShortNameProperty]
    );

    // The library reports several statuses at once (e.g. "loading" for every country in view, from inside its own
    // effect), but Mendix ignores execute() while the action is still running. So queue them, keeping only each
    // country's latest status (see statusQueue.js), and run the next one only once Mendix hands over a new ActionValue
    // that isn't executing. If no new ActionValue comes (an action that finishes without one), try again after a second.
    const statusQueue = useRef(createStatusQueue());
    const executedWith = useRef(undefined);
    const [statusTick, setStatusTick] = useState(0);
    const regionStatusChange = useCallback(({ status, countryCode }) => {
        statusQueue.current.push(status, countryCode);
        setStatusTick(tick => tick + 1);
    }, []);
    useEffect(() => {
        const action = onRegionStatusChange;
        if (!action || statusQueue.current.size === 0) {
            return undefined;
        }
        if (!action.canExecute) {
            statusQueue.current.clear();
            return undefined;
        }
        if (action.isExecuting || executedWith.current === action) {
            const retry = setTimeout(() => {
                executedWith.current = undefined;
                setStatusTick(tick => tick + 1);
            }, 1000);
            return () => clearTimeout(retry);
        }
        executedWith.current = action;
        action.execute(statusQueue.current.shift());
        if (statusQueue.current.size > 0) {
            setStatusTick(tick => tick + 1);
        }
        return undefined;
    }, [onRegionStatusChange, statusTick]);

    // Start downloading the detailed borders as soon as the pointer is over a zoomable map, so they are usually there
    // by the time the user has zoomed in.
    const preloadDetailedBorders = useCallback(() => {
        if (zoom?.detailedGeometry) {
            preloadDetailedCountryGeometry().catch(() => undefined);
        }
    }, [zoom]);

    // Pins without a latitude or longitude are skipped. The library skips coordinates out of range itself and, when
    // pins overlap, keeps the one that comes first in the list. Color, shape and tooltip are only set when given, so
    // the library's defaults (Pin color, round, no tooltip) apply otherwise.
    const pins = useMemo(() => {
        if (!pinList?.items || !pinLatitude || !pinLongitude) {
            return undefined;
        }
        return pinList.items.flatMap(item => {
            const latitude = toMapValue(pinLatitude.get(item).value);
            const longitude = toMapValue(pinLongitude.get(item).value);
            if (typeof latitude !== "number" || typeof longitude !== "number") {
                return [];
            }
            const pin = { id: item.id, coordinates: [longitude, latitude], caption: pinCaption?.get(item).value ?? "" };
            const itemColor = textOrUndefined(pinItemColor?.get(item).value);
            const shape = textOrUndefined(pinShape?.get(item).value)?.toLowerCase();
            const tooltip = textOrUndefined(pinTooltip?.get(item).value);
            if (itemColor) {
                pin.color = itemColor;
            }
            if (pinShapes.has(shape)) {
                pin.shape = shape;
            }
            if (tooltip) {
                pin.tooltip = tooltip;
            }
            return [pin];
        });
    }, [pinList, pinLatitude, pinLongitude, pinCaption, pinItemColor, pinShape, pinTooltip]);

    const tooltipText = useCallback(
        ({ countryCode, countryName, countryValue: value, prefix, suffix }) =>
            [countryName, prefix, labels[countryCode] ?? String(value), suffix].filter(Boolean).join(" "),
        [labels]
    );

    const clickAction = useCallback(
        ({ countryCode }) => {
            if (!onClickAction) return;

            if (onClickAction.isExecuting || !onClickAction.canExecute) {
                console.warn("onClickAction cannot be executed.");
                return;
            }
            onClickAction.execute({ clickedIsoCode: countryCode });
        },
        [onClickAction]
    );

    // An empty color would become fill: "" (black); undefined lets the library use its default color.
    return (
        <div
            className={classNames("widget-worldmap", { "widget-worldmap--zoom": zoom }, className)}
            style={style}
            onPointerEnter={zoom ? preloadDetailedBorders : undefined}
        >
            <WorldMap
                color={color || undefined}
                theme={themes.has(theme) ? theme : undefined}
                showAntarctica={showAntarctica === true}
                dataList={dataLists[dataList] ?? false}
                valueSuffix={valueSuffix}
                size={sizeEnum}
                data={countries}
                onClickFunction={clickAction}
                tooltipTextFunction={tooltipText}
                zoom={zoom}
                labelColor={labelColor || undefined}
                waterLabelColor={waterLabelColor || undefined}
                regionLabelColor={regionLabelColor || undefined}
                detailLevel={regionProvider ? "regions" : undefined}
                detailProvider={regionProvider}
                onDetailStatusChange={regionProvider && onRegionStatusChange ? regionStatusChange : undefined}
                pins={pins}
                pinColor={pinColor || undefined}
            />
        </div>
    );
}

# Changelog

All notable changes to the World Map widget are documented in this file.

## [2.4.0] - 2026-12-03

### Upgrading from 2.3.x

-   Existing World Map widgets show "widget definition has changed": right-click the widget and choose Update widget, or
    use App → Update all widgets. The new settings start off, so existing maps look the same, with one exception: the
    new Data list (General tab) is on, hidden, so screen readers can read the countries with data. Set it to None to
    leave it out.
-   Requires Mendix 11.12.5 or later, as before. Building the widget needs Node 22, version 22.18 or later.

### Added

-   Theme: **Atlas light**, with pale blue water inside the globe's outline, white land, soft gray borders, dotted region
    borders and a sans-serif font for the names on the map.
-   **Antarctica** (General tab, off by default): draws Antarctica as land without data.
-   **Data list** (General tab, Hidden by default): every country with data and its tooltip text, as a list for screen
    readers and keyboard users, hidden or visible.
-   **Country name format** (Zoom tab): Long (the default), Short (the UN three-letter code) or Auto.
-   **Oceans, seas and lakes** (Zoom tab, off by default): names oceans and seas, and draws and names the 100 largest
    lakes, with a configurable color. The data is a separate 350 kB file, downloaded only when needed.
-   **Region names** (Regions tab, off by default): names regions where they fit, in full or short (Region short name
    property, e.g. `postal`), with a configurable color.
-   Pins (Pins tab): **Color per pin** and **Shape** (round, square or diamond) expressions, a **Tooltip** per pin
    (shown on hover and keyboard focus, read by screen readers), and, with zoom, **Pin size zoomed out**, **Captions
    from zoom** and **Keep overlapping pins**.
-   Accessibility from the library: pins with a tooltip are in the Tab order, Escape closes an open tooltip before it
    resets the zoom, countries out of view leave the Tab order, and zoom announcements include the zoom level.

### Changed

-   Updated react-svg-worldmap to 3.0.2 (pinned to 3.0.x). Its one visible change, drawing Antarctica by default, is off
    in the widget (see Antarctica above), so existing maps look the same. Atlas keeps its 2.3 look. The new `preset` and
    `styleMode` options of 3.0.1 and 3.0.2 are not used: the widget sets its own options, and it renders in the browser,
    where styles set by React already work under a strict Content Security Policy.
-   Detailed borders now come in two levels: the whole world, simplified (about 1.1 MB instead of 2.4 MB, still
    downloaded when the pointer is first over a zoomable map), and from zoom 16 the countries in view at full detail,
    one file per country. The files moved to `assets/map-<library version>/` in the widget package, which grows from
    about 0.7 MB to about 2.9 MB; users only download what they zoom into.
-   Kept on their current versions on purpose: @mendix/pluggable-widgets-tools 11.15 (11.16 moves to another React
    version, and must match the Mendix version the widget targets), d3-geo 2 (the version react-svg-worldmap uses, so
    it's bundled once) and license-checker-rseidelsohn 4 (5 needs Node 24).

## [2.3.0] - 2026-11-09

### Upgrading from 2.2.x

-   Existing World Map widgets show "widget definition has changed": right-click the widget and choose Update widget, or
    use App → Update all widgets. The new settings start off, so existing maps don't change.
-   The widget moves from the toolbox's Add-ons category to Display.

### Added

-   Zoom and pan (Zoom tab, off by default): zoom buttons, double-click, keyboard, Ctrl/Cmd + mouse wheel and dragging.
    While zoomed, the map shows the names of the countries they fit inside. Settings for the maximum zoom, the buttons,
    the country names and their color.
-   Pins (Pins tab): markers with a caption at a latitude and longitude, from their own data source, with a configurable
    color. They are shown with or without zoom.
-   New toolbox icon and tile, each in a light and a dark version.
-   The Studio Pro preview shows the zoom buttons, the country names and three sample pins when they are configured.
-   Theme (General tab): Default, or Atlas, with blue water, slate borders and light land.
-   Detailed borders (Zoom tab, on by default): sharper Natural Earth 10m country borders from a configurable zoom
    level. They are a separate 2.4 MB file in the widget package, downloaded only when a user points at a zoomable map.
-   Regions (new Regions tab, off by default): the states, provinces or other regions of the countries in view, as
    dashed lines from a configurable zoom level. They come from GeoJSON files per country, by default from the app's
    `theme/web/regions` folder (`regions/{code}.json`), optionally limited to a list of countries. The Region data URL
    takes the two-letter (`{code}`) or three-letter (`{code3}`, e.g. geoBoundaries' file names) ISO code. An On region
    status change action receives each country's latest loading status: statuses that haven't run yet are replaced by
    newer ones, and dropped when the regions are hidden again.

### Changed

-   Updated react-svg-worldmap to 2.7.0 (pinned to 2.7.x), which adds zoom, pins, country names, the Atlas theme,
    detailed borders and regions. Maps without zoom and pins look and work the same as before. Maps with zoom get the
    detailed borders unless you turn them off. The widget's JavaScript is about 10 KB bigger than with 2.5.0.
-   `LICENSE` names Stoneworx as the copyright holder and now includes the notices of bundled packages that don't ship a
    license file (react-svg-worldmap and react-path-tooltip), and the source of the map data (Natural Earth).

## [2.2.1] - 2026-10-20

### Changed

-   Updated react-svg-worldmap to 2.3.0 and @mendix/pluggable-widgets-tools to 11.15.0. The map looks and works the
    same: the library's new features (a disputed-territories overlay and the Equal Earth projection) are opt-in, and the
    widget doesn't use them. The library now always includes its disputed-territory shapes, so the widget's JavaScript
    is about 28 KB (15%) larger.
-   Requires Mendix 11.12.5 or later, as 2.2.0 does. Building the widget now needs Node 22, version 22.18 or later.

### Removed

-   The demo module (`demo/WorldMap.mpk`) is no longer in the repository. The
    [live demo](https://world-map-sandbox.mxapps.io/) shows the same maps.

## [2.2.0] - 2026-10-14

### Upgrading from 2.1.x

-   **Requires Mendix 11.12.5 or later**, the version this release is built and tested with. 2.1.1 and 2.1.2 required
    Mendix 10.21; apps on Mendix 10.21 to 11.12.4 can keep using 2.1.2.
-   Existing World Map widgets show "widget definition has changed": right-click the widget and choose Update widget, or
    use App → Update all widgets.
-   The new Value suffix starts empty, so tooltips look the same as before.
-   **Responsive maps can get bigger.** "Responsive" (the default size) now fills the full width of its container, with
    a height of 3/4 of the width. Before, it was capped at 75% of the smaller of the window's width and height. For
    example, in a 1400px wide container a responsive map is now 1400 × 1050px. To keep a map smaller, choose a fixed
    size (sm to xxl) or limit the width of its container.

### Added

-   "Value suffix" property: translatable text shown after the value in the country tooltip, e.g. "people". Empty by
    default.
-   Design-mode preview in Studio Pro: the map with sample countries, using the configured size, color and value suffix.
-   The widget's Class and Style properties are now applied to the map.
-   Unit tests (`npm test`).

### Changed

-   Tooltip values are formatted by Mendix in the user's language, with thousands separators.
-   The widget no longer needs to be placed in a data view.
-   Responsive maps fill the width of their container (see "Upgrading from 2.1.x").
-   Updated react-svg-worldmap to 2.1.0 and @mendix/pluggable-widgets-tools to 11.12.0.
-   Demo module re-exported with the release build of this version of the widget. It now requires Studio Pro 11.12.5 or
    later. Each demo map has its own value suffix, with English and Dutch texts. A new scheduled event restores the
    sample data every day at 03:00 UTC.

### Fixed

-   Integer, Long and Decimal values now shade countries according to their value.
-   Countries without an ISO code or value are skipped instead of skewing the shading or breaking the map. This includes
    text values with only spaces, and ISO codes the map doesn't know (e.g. "PRT"), which used to stretch the shading
    range.
-   If several objects have the same ISO code, the last one with a value is used, and the others no longer stretch the
    shading range.
-   An empty Color no longer turns highlighted countries black.
-   The map now updates when the Country ISO or Value attribute changes.
-   Long tooltips are no longer cut off on small maps, and the tooltip arrow no longer shows above the map before the
    first hover.
-   Removed a stray `console.log()` that printed an empty line on every data load.

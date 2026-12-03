# World Map Mendix Pluggable Widget

World Map Mendix Pluggable Widget based on
[https://yanivam.github.io/react-svg-worldmap/](https://yanivam.github.io/react-svg-worldmap/) that allows you to draw
countries on a world map.

<img alt="Mendix Pluggable Widget World Map Logo" src="https://raw.githubusercontent.com/StoneworxNL/worldmap-mendix/main/src/WorldMap.icon.png" width="65px"/>

![World Map demo: tooltips, On Click and the countries data](https://raw.githubusercontent.com/StoneworxNL/worldmap-mendix/main/images/demo.gif)

[Download the demo as a video (MP4, 41 s)](https://github.com/StoneworxNL/worldmap-mendix/releases/download/v2.2.0/WorldMap-demo.mp4)
· [Try the live demo](https://world-map-sandbox.mxapps.io/)

## Features

-   Shades each country by a number (Integer, Long or Decimal attribute): the higher the value, the stronger the color.
    Text (String) values highlight their countries and show the text in the tooltip.
-   Tooltips show the value formatted by Mendix in the user's language, with thousands separators, followed by an
    optional, translatable suffix such as "people".
-   A responsive size that fills its container, or fixed widths from 240px to 1200px.
-   An On Click action that receives the clicked country's ISO code.
-   Optional zoom and pan, with zoom buttons and country names that appear as you zoom in.
-   Optional pins: markers with a caption at a latitude and longitude, e.g. offices or cities, each with its own color,
    shape and tooltip if you like, and pins that grow as users zoom in.
-   Optional Atlas themes: Atlas (blue water, slate borders and light land) and Atlas light (pale blue water, white land).
-   Sharper (Natural Earth 10m) country borders when zoomed in, downloaded only when a user zooms in that far.
-   Optional names of oceans, seas and the largest lakes, and optional Antarctica.
-   Optional regions: states, provinces or other regions of the countries in view, from your own GeoJSON files, drawn as
    dashed lines when zoomed in, optionally with their names, and with an action that reports their loading status.
-   Accessible: keyboard zoom and pan, and a list of the countries with data for screen readers.
-   Works anywhere on a page; no data view needed. The widget's Class and Style properties apply to the map.
-   A design-mode preview in Studio Pro.

## Requirements

Mendix 11.12.5 or later. The widget is built with the Mendix 11.15 widget tools and tested with Mendix 11.12.5.

## How To Use

1. Create an entity to store the countries (ISO code and value). It can be a database entity, or a non-persistent one
   that a microflow or nanoflow data source fills. Note that the value may be a number (Integer, Long, Decimal) or a
   string.
2. Add the 'World Map' widget to a page.
3. Set up the Countries' datasource, as well as the attributes you'd like to use for the ISO Code and Value.
4. Set the size and color. "Responsive" (the default) fills the width of its container, with a height of 3/4 of the
   width; the other sizes are fixed widths that shrink to fit a smaller container.
5. Optionally, set a value suffix to show after the value in the country tooltip, e.g. "people" (empty by default). It
   is a translatable text, so it can differ per language.
6. Optionally, turn on zoom and pan on the Zoom tab, and add pins on the Pins tab (see "Zoom and pins" below).

![The World Map properties in Studio Pro](https://raw.githubusercontent.com/StoneworxNL/worldmap-mendix/main/images/config.png)

## Properties

| Property            | Description                                                                                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Countries           | The data source with one object per country.                                                                                                                                                                                    |
| Country ISO         | String attribute with the country's two-letter ISO 3166-1 code, e.g. "PT". Case and surrounding spaces are ignored. Two regions use other codes; see "Tooltips and data" below.                                                 |
| Value               | Integer, Long, Decimal or String attribute. Numbers set how strongly the country is colored; text is shown in the tooltip.                                                                                                      |
| Value suffix        | Optional, translatable text shown after the value in the tooltip, e.g. "people". Empty by default.                                                                                                                              |
| Size                | Responsive (Auto), the default: the full width of the container, with a height of 3/4 of the width. Or a fixed width: sm (240px), md (336px), lg (480px), xl (640px) or xxl (1200px), which shrinks to fit a smaller container. |
| Color               | Color of highlighted countries, e.g. "red" or "#0f828c". If left empty, the map uses light gray (`#dddddd`).                                                                                                                    |
| Theme               | Default; Atlas (blue water, slate borders, light land); or Atlas light (pale blue water inside the globe's outline, white land, soft gray borders, dotted region borders and a sans-serif font for names on the map).            |
| Antarctica          | Draws Antarctica as land without data (no tooltip, no click). Off by default; the map is then taller.                                                                                                                           |
| Data list           | Lists every country with data, with its tooltip text, below the map, for screen readers and keyboard users. Hidden (the default) is read by screen readers only; Visible shows it; None leaves it out.                         |
| On Click            | Optional action to run when a country is clicked. The clicked country's ISO code is available to it as the `$clickedIsoCode` variable.                                                                                          |
| Zoom and pan        | Zoom tab. Off by default. Lets users zoom and pan the map; see "Zoom and pins" below.                                                                                                                                           |
| Maximum zoom        | Zoom tab. How far users can zoom in, as a multiple of the whole map. Default 8, from 2 to 20.                                                                                                                                   |
| Zoom buttons        | Zoom tab. Shows the zoom in, zoom out and reset buttons in the map's bottom-right corner. On by default.                                                                                                                        |
| Country names       | Zoom tab. Shows the names of countries they fit inside; more appear as users zoom in. On by default.                                                                                                                            |
| Country name color  | Zoom tab. Color of the country names. If left empty, dark gray (`#222222`).                                                                                                                                                     |
| Country name format | Zoom tab. Long (United States, the default), Short (the UN three-letter code, USA) or Auto (the name where it fits, the code otherwise).                                                                                        |
| Oceans, seas and lakes | Zoom tab. Off by default. Names the oceans and seas, and draws and names the 100 largest lakes, as users zoom in; see "Oceans, seas and lakes" below. With **Water name color**.                                            |
| Region names        | Regions tab. Off by default. Names the regions they fit inside, with **Region name format** (Auto, Long or Short), **Region short name property** and **Region name color**; see "Regions" below.                            |
| Pins                | Pins tab. Optional data source with one object per pin.                                                                                                                                                                         |
| Latitude, Longitude | Pins tab. Decimal, Integer or Long attributes with the pin's position in degrees: latitude from -90 to 90, longitude from -180 to 180. Pins without a valid position are skipped.                                               |
| Caption             | Pins tab. Text shown next to the pin, e.g. the city name. It can include attribute values.                                                                                                                                      |
| Pin color           | Pins tab. Fill color of the pins. If left empty, red (`#b91c1c`).                                                                                                                                                               |
| Color per pin       | Pins tab. Optional expression with each pin's fill color, e.g. `if $currentObject/Kind = MyModule.Kind.Office then '#1d4ed8' else ''`. Empty: Pin color.                                                                      |
| Shape               | Pins tab. Optional expression with each pin's shape: `'pin'` (round, the default), `'square'` or `'diamond'`, e.g. `getKey($currentObject/Kind)`.                                                                             |
| Tooltip             | Pins tab. Optional text shown when users point at a pin or reach it with the Tab key. It can include attribute values.                                                                                                         |
| Pin size zoomed out (%), Captions from zoom, Keep overlapping pins | Pins tab, with zoom. How big pins are when zoomed out (default 100%), from which zoom level captions show (default 1), and whether overlapping pins stay with only their captions hidden. |
| Class, Style        | The Common tab's Class and Style properties are applied to the map's root element.                                                                                                                                              |

### Tooltips and data

A country's tooltip shows its name, its value and the value suffix, e.g. "Brazil 216,400,000 people". Values are
formatted by Mendix in the user's language, with thousands separators.

The map draws 175 countries and territories. 173 of them use their two-letter ISO 3166-1 code, e.g. "PT". The other two
use three-letter codes: Northern Cyprus is `CYP` and Somaliland is `SOM`. Those happen to be the official three-letter
codes of Cyprus and Somalia, so if your data uses three-letter codes, `CYP` and `SOM` color Northern Cyprus and
Somaliland instead of being skipped, and clicking either region passes `CYP` or `SOM` as `$clickedIsoCode`.

Objects without a value, or with an ISO code the map doesn't know (e.g. "PRT"), are not shown. If several objects have
the same ISO code (ignoring case and spaces), the last one with a value is used. Long tooltips may extend beyond the
map; a parent container with `overflow: hidden` will clip them.

## Zoom and pins

With **Zoom and pan** on, users can zoom with the zoom buttons, by double-clicking, with Ctrl/Cmd + mouse wheel or a
trackpad pinch, or with the keyboard once the map has focus (`+` and `-` to zoom, the arrow keys to pan, Escape to
reset), and pan by dragging. A plain mouse wheel still scrolls the page. While zooming, the map shows the names of the
countries they fit inside. Clicking a country still runs the On Click action. A zoomable map clips its content to its
box, so tooltips near its edges can be cut off.

**Pins** are drawn with or without zoom. Each pin needs a latitude and a longitude; the caption is optional. Pins don't
respond to clicks. **Color per pin** and **Shape** tell kinds of pins apart; use shapes as well as colors, so users who
can't tell the colors apart can still tell the pins apart. A pin with a **Tooltip** shows it on hover and on keyboard
focus, gets a 24 px target and is in the Tab order; pins without one ignore the pointer.

When two pins overlap, counting their captions, only the one that comes first in the Pins data source is drawn, so sort
the data source by importance. Zooming in makes room for the others. With zoom, **Keep overlapping pins** keeps every
pin and hides only the captions that would overlap, **Pin size zoomed out** starts pins smaller (e.g. 30%) so they
overlap less, and **Captions from zoom** shows captions only from a zoom level. **With zoom off, overlapping pins stay
hidden, and long captions hide more pins**: Studio Pro shows a warning for pins without zoom. Keep the Pins data source to a few
hundred objects at most (for example with an XPath constraint): every pin is checked against the others each time the
map zooms.

On a map without zoom, pin captions near the edge of the map can extend beyond it, like tooltips do.

### Detailed borders

With zoom on, the map switches to detailed (Natural Earth 1:10m) country borders and coastlines from zoom level 2
(**Detailed borders from zoom**). The widget ships them as separate files in `assets/map-<library version>/`, next to
its JavaScript:

-   `countries-detailed.json`, the whole world, simplified (about 1.1 MB, about 230 kB when the server compresses it). It
    is downloaded once, the first time the pointer is over a zoomable map, and not at all for maps without zoom.
-   `countries-fine/<code>.json`, one file per country at full detail, downloaded only for the countries in view from
    zoom level 16 (so only with a Maximum zoom of 16 or more).

Turn **Detailed borders** off to never download them.

The files' address is built from Mendix's `mx.remoteUrl` and the widget's `dist` folder. This has been checked on a
local Studio Pro run only: check it once on your deployed environment (for example Mendix Cloud, or on premises behind
IIS or nginx with a context path), and make sure the server sends `.json` files compressed.

### Oceans, seas and lakes

With **Oceans, seas and lakes** on (Zoom tab), the map names the oceans and seas and draws and names the 100 largest
lakes (Natural Earth, public domain, names as the UN uses them in English). More names appear as users zoom in. The data
is a separate file, `assets/map-<library version>/water.json` (about 350 kB, about 95 kB compressed), downloaded once
when the map first needs it. The names show best with the Atlas themes, whose water is blue.

### Regions

With **Regions** on (Regions tab, needs zoom), the map draws the regions of the countries in view as dashed lines from
**Regions from zoom** (default 4). The widget doesn't include region data: **Region data URL** is the address of a
GeoJSON FeatureCollection per country. It can use two placeholders:

-   `{code}`: the country's two-letter ISO 3166-1 code in upper case, e.g. `PT`.
-   `{code3}`: its three-letter code, e.g. `PRT`, so files named like geoBoundaries' (e.g.
    `geoBoundaries-{code3}-ADM1_simplified.geojson`) work without renaming. Northern Cyprus and Somaliland have no
    three-letter ISO code, so they get no regions with `{code3}`.

**Keep the files in your app.** The default, `regions/{code}.json`, is relative to the app's root URL, so it reads the
files from your app's `theme/web/regions` folder (`theme/web/regions/PT.json`, and so on). Polygons may use either ring
order. **Countries with regions** (e.g. `US, CA, BR`) limits the requests to the countries you have files for; when it's
empty, every country in view is requested once, and a 404 counts as "no regions". **Region name property** is the
feature property with the region's name (default `name`).

**Region names** labels the regions they fit inside, below the country names. **Region name format** Auto (the default)
shows the name where it fits and the short name otherwise; Long always the name; Short always the short name. The short
name comes from **Region short name property**, e.g. `postal` in Natural Earth's files (`MA` for Massachusetts); without
it, regions only get their full name.

An address on another site works too, but every end user's browser then requests the files from that site: it gets
their IP addresses (a privacy and GDPR concern), the app's Content Security Policy must allow it in `connect-src` (Mendix
Cloud's HTTP headers, for example, block it unless you add it), the site must allow cross-origin requests, and the files
can change without your app knowing.

Natural Earth's [Admin 1 – States, Provinces](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/) (public
domain) and [geoBoundaries](https://www.geoboundaries.org/) (name property `shapeName`) are good sources. geoBoundaries
is licensed under CC BY 4.0, so an app that shows its regions must credit it on screen, for example with a line below
the map. Use simplified files (geoBoundaries' `_simplified` files, or Natural Earth's 1:50m): full-resolution region
files can be tens of MB per country, and the widget processes them in the browser's main thread, so the page freezes
while a large file loads.

**On region status change** runs with a country's latest status when its regions start loading (`loading`), are drawn
(`ready`), have no file (`unavailable`) or fail to load (`failed`), and with `idle` when the user zooms out past Regions
from zoom. Its variables are the status and the country's ISO code (empty for `idle`). Zooming over many countries
reports many statuses, and the action runs them one at a time: only each country's latest status waits its turn, and
`idle` drops the ones that haven't run yet. Use a nanoflow for this action; a microflow makes a server round trip for
every status. Regions don't respond to clicks or show tooltips.

### Language

Country names, ocean, sea and lake names, the zoom buttons' screen-reader labels and the zoom status announcements come
from react-svg-worldmap and are in English only, also in apps in other languages.

## On Click Action

To handle clicks on the map, create a microflow or nanoflow with a String parameter to receive the clicked country's ISO
code, and select it as the widget's On Click action. In the action's settings, set that parameter to `$clickedIsoCode`.

![The On Click action, passing $clickedIsoCode to a nanoflow parameter](https://raw.githubusercontent.com/StoneworxNL/worldmap-mendix/main/images/onclick-settings.png)

![A nanoflow with a String parameter for the clicked ISO code](https://raw.githubusercontent.com/StoneworxNL/worldmap-mendix/main/images/onclick-nanoflow.png)

The ISO code comes from the browser, so treat it like any other user input: validate it in your microflow (for example,
check that a matching Country object exists) before using it.

## Studio Pro preview

In Design mode, Studio Pro draws the map with sample countries, using the configured size, color and value suffix. The
preview always uses sample numbers, so even a map with a String value shows graded shading in Studio Pro. Structure mode
shows Studio Pro's default widget box.

![The design-mode preview in Studio Pro](https://raw.githubusercontent.com/StoneworxNL/worldmap-mendix/main/images/preview.png)

## Live demo

[Try the World Map in a Mendix app running on the cloud](https://world-map-sandbox.mxapps.io/).

The demo shows four maps, one per value type: Integer (Responsive), String (240px), Long (336px) and Decimal (1200px),
each with its own value suffix in English and Dutch. Clicking a country on the first map runs a nanoflow that shows the
clicked ISO code. The Configure Countries page holds the data behind the maps. Its "Reset demo data" button, and a
scheduled event every day at 03:00 UTC, restore the sample data.

The demo is public, so please be mindful when changing its data, to keep it working for everyone.

### Countries' Configuration Example

![The Configure Countries page with a country's edit dialog](https://raw.githubusercontent.com/StoneworxNL/worldmap-mendix/main/images/configcountries.png)

### Responsive map

![The responsive map with a tooltip](https://raw.githubusercontent.com/StoneworxNL/worldmap-mendix/main/images/demoInt.png)

## Development

Building the widget needs Node 22, version 22.18 or later.

-   `npm run lint`: checks formatting and code style.
-   `npm test`: runs the unit tests.
-   `npm run build`: development build in `dist/<version>/`, also copied to the Mendix app set in `config.projectPath`.
-   `npm run release`: production build in `dist/<version>/`. Use this one for the Marketplace. It is not copied to the
    Mendix app: to try it, copy `dist/<version>/stoneworx.WorldMap.mpk` to the app's `widgets` folder yourself.

## Issues, suggestions and feature requests

Let us know if you find any issues or if you have any feature requests.

maptilersdk.config.apiKey = mapToken;

let coordinates =
  listing.geometry.coordinates != ""
    ? listing.geometry.coordinates
    : [72.8311, 21.1702];

const map = new maptilersdk.Map({
  container: "map", // container's id or the HTML element to render the map
  style: maptilersdk.MapStyle.STREETS,
  center: coordinates, // starting position [lng, lat]
  zoom: 9, // starting zoom
  projection: "globe",
});

const marker = new maptilersdk.Marker({ color: "red" })
  .setLngLat(coordinates)
  .setPopup(
    new maptilersdk.Popup({ offset: 25 }).setHTML(
      `<h4>${listing.title}</h4><p>Exact Location will be provided after booking</p>`
    )
  )
  .addTo(map);

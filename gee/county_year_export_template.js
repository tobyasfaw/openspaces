// OpenSpaces county-year export template for Google Earth Engine
// Purpose: create the county-level CSV that the React dashboard can consume.
// Replace `annualClassImage(year)` with the final OpenSpaces classified image for that year.

var counties = ee.FeatureCollection('TIGER/2018/Counties')
  .filter(ee.Filter.eq('STATEFP', '06'));

var years = ee.List.sequence(1984, 2024);

// TODO: wire this to the final seven-class OpenSpaces raster.
// Expected class codes:
// 1 Forest, 2 ShrubGrass, 3 Water, 4 Farmland, 5 Suburban, 6 Urban, 7 Desert/Barren
// Desert/Barren should be exported as its own variable, not inferred as leftover area.
function annualClassImage(year) {
  // Example placeholder only:
  // return ee.Image('users/YOUR_ACCOUNT/openspaces/classified_' + year).rename('class');
  throw new Error('Connect annualClassImage(year) to your exported OpenSpaces classified raster.');
}

function summarizeYear(year) {
  year = ee.Number(year);
  var img = annualClassImage(year);
  var pixelArea = ee.Image.pixelArea().divide(1e6).rename('area_km2');
  var byClass = pixelArea.addBands(img.rename('class')).reduceRegions({
    collection: counties,
    reducer: ee.Reducer.sum().group({ groupField: 1, groupName: 'class' }),
    scale: 30,
    tileScale: 4
  });

  return byClass.map(function(f) {
    var groups = ee.List(f.get('groups'));
    var total = ee.Number(groups.map(function(g) { return ee.Dictionary(g).getNumber('sum'); }).reduce(ee.Reducer.sum()));
    function pct(code) {
      var hit = groups.filter(ee.Filter.eq('class', code));
      var area = ee.Number(ee.Algorithms.If(hit.size(), ee.Dictionary(hit.get(0)).get('sum'), 0));
      return area.divide(total).multiply(100);
    }
    var forest = pct(1);
    var shrubGrass = pct(2);
    var water = pct(3);
    var farmland = pct(4);
    var suburban = pct(5);
    var urban = pct(6);
    var desert = pct(7);
    return ee.Feature(null, {
      county: f.get('NAME'),
      year: year,
      forest: forest,
      shrub_grass: shrubGrass,
      water_wetlands: water,
      farmland: farmland,
      suburban: suburban,
      urban: urban,
      desert_barren: desert,
      open_space: forest.add(shrubGrass).add(water),
      developed: urban.add(suburban)
    });
  });
}

var output = ee.FeatureCollection(years.map(summarizeYear)).flatten();

Export.table.toDrive({
  collection: output,
  description: 'openspaces_county_year_1984_2024',
  fileNamePrefix: 'county-open-space',
  fileFormat: 'CSV'
});

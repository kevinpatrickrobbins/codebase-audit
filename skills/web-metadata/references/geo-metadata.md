# Geographic Metadata (Geo-JSON & Meta Tags)

## Geo-JSON

Standard for encoding geographic data structures. Often used in `<script>` tags for map integrations or location-based services.

### Example

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [-122.4194, 37.7749]
      },
      "properties": {
        "name": "San Francisco Office"
      }
    }
  ]
}
```

## Geo Meta Tags

Legacy tags for basic location signals to search engines.

### Example

```html
<meta name="geo.region" content="US-CA" />
<meta name="geo.placename" content="San Francisco" />
<meta name="geo.position" content="37.7749;-122.4194" />
<meta name="ICBM" content="37.7749, -122.4194" />
```

## Best Practices

- **Use Schema.org instead**: For business locations, prefer `PostalAddress` and `GeoCoordinates` within an `Organization` or `LocalBusiness` JSON-LD object.
- **Accuracy**: Ensure coordinates match the physical address exactly.

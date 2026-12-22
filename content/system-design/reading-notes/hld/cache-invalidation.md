# Cache Invalidation

## What is it

- is the process of removing data from the cache when it is no longer valid.
- essential to ensure that the data stored in the cache is accurate and up-to-date.

## Cache Invalidation Methods

### Purge

- removes cached content for a specific object, URL, or a set of URLs immediately.
- typically used when there is an update or change to the content and the cached version is no longer valid.

### Refresh

- fetches request content from the origin server (even if cached content is available) and updates the Cache.

### Ban

- invalidates cached content based on specific criteria.
  - eg. a URL pattern, or a header
- any cached content that matches specified criteria is immediately removed

### Time-To-Live (TTL) Expiration

- sets a TTL value for cached content
- after the TTL, the content is considered stale and must be refreshed.
- if the TTL value has expired, data is fetched from origin server and cached.

### Stale-while-revalidate

- serves stale content from the cache, while the content is being updated in the background.
- used in web browsers and CDNs
- once the latest version is fetched, cache version is updated.
- ensures that the user is always served content quickly
  - even if the cached version is slightly outdated

---

## Sources

- https://www.designgurus.io/blog/caching-system-design-interview

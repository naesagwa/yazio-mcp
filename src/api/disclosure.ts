// Collect aliases before validation strips unknown fields. Only the projected
// values are checked, so an excluded sibling need not suppress a valid result.
const sensitive =
  /(?:password|passwd|secret|token|cookie|authorization|login|username|email|uuid|accountid|userid|customerid|clientid)$/i;
const marker =
  /@|\b(?:bearer|basic)\s+|(?:password|passwd|secret|token|cookie|authorization|login|username|email|uuid|account[_ -]?id|user[_ -]?id|customer[_ -]?id)\s*["']?\s*[:=]|\bcus_[\w-]+|\beyJ[\w-]+\.[\w-]+\.[\w-]+/i;
const uuid = /[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}/i;

export class DisclosureGuard {
  private known = new Set<string>();

  observe(value: unknown, privateField = false) {
    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        this.observe(child, privateField || sensitive.test(key.replace(/[^a-z0-9]/gi, '')));
      }
    } else if (privateField && (typeof value === 'string' || typeof value === 'number') && value !== '') {
      this.known.add(String(value));
      if (typeof value === 'string' && privateField) {
        const bearer = /^(?:Bearer|Basic)\s+(.+)$/i.exec(value);
        if (bearer) this.known.add(bearer[1]);
        for (const match of value.matchAll(/(?:^|;\s*)[\w.-]+=([^;]+)/g)) this.known.add(match[1]);
      }
    }
  }

  check(value: unknown, key = '') {
    if (value && typeof value === 'object') {
      for (const [field, child] of Object.entries(value)) this.check(child, Array.isArray(value) ? key : field);
    } else if (typeof value === 'string' || typeof value === 'number') {
      const text = String(value);
      if (marker.test(text) || (uuid.test(text) && !['id', 'ids', 'product_id', 'recipe_id'].includes(key)))
        throw Error('SENSITIVE_OUTPUT');
      for (const secret of this.known) {
        if (text === secret || (typeof value === 'string' && text.includes(secret))) throw Error('SENSITIVE_OUTPUT');
      }
    }
  }
}

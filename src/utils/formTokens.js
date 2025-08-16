const TOKEN_RE =
  /\[\[field:(text|email|date|number|textarea|select|checkbox):([a-zA-Z0-9_]+)\|([^|\]]+)(?:\|([^|\]]+))?\]\]/g;

export function parseFormTokens(htmlOrText) {
  if (!htmlOrText) return { cleanedHtml: htmlOrText || "", fields: [] };

  const fields = [];
  let cleanedHtml = htmlOrText;

  cleanedHtml = cleanedHtml.replace(
    TOKEN_RE,
    (_m, type, name, label, options) => {
      const field = {
        type,
        name,
        label: label.trim(),
        options: [],
        required: false,
      };

      // options are only for select; keep comma-separated list
      if (type === "select" && options) {
        field.options = options
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }

      fields.push(field);
      // strip token text from the content that users read
      return "";
    }
  );

  return { cleanedHtml, fields };
}

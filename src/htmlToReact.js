import { createElement } from 'react';

const ATTRIBUTE_NAMES = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  minlength: 'minLength',
  autocomplete: 'autoComplete',
  contenteditable: 'contentEditable',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
  cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing',
  datetime: 'dateTime',
  formnovalidate: 'formNoValidate',
  novalidate: 'noValidate',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
  viewbox: 'viewBox',
  'xlink:href': 'xlinkHref',
};

const BOOLEAN_ATTRIBUTES = new Set([
  'checked', 'disabled', 'hidden', 'multiple', 'muted', 'open', 'required',
  'selected', 'autofocus', 'autoplay', 'controls', 'loop', 'readonly', 'novalidate',
]);

function styleObject(styleText) {
  const style = {};
  for (const declaration of styleText.split(';')) {
    const separator = declaration.indexOf(':');
    if (separator < 0) continue;
    const name = declaration.slice(0, separator).trim();
    const value = declaration.slice(separator + 1).trim();
    if (!name || !value) continue;
    const property = name.startsWith('--')
      ? name
      : name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    style[property] = value;
  }
  return style;
}

function nodeToReact(node, key) {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const tag = node.localName;
  const props = { key };
  for (const attribute of Array.from(node.attributes)) {
    const name = attribute.name.toLowerCase();
    if (name === 'style') {
      props.style = styleObject(attribute.value);
      continue;
    }
    if (name === 'checked') {
      props.defaultChecked = true;
      continue;
    }
    if (name === 'selected') {
      props.selected = true;
      continue;
    }
    if (tag === 'input' && name === 'value') {
      props.defaultValue = attribute.value;
      continue;
    }
    const propName = ATTRIBUTE_NAMES[name] || attribute.name;
    props[propName] = BOOLEAN_ATTRIBUTES.has(name) ? true : attribute.value;
  }

  // Table rows may not hold the whitespace between tags; React warns about it.
  const nodes = /^(table|thead|tbody|tfoot|tr)$/.test(tag) ? Array.from(node.childNodes).filter((child) => child.nodeType !== Node.TEXT_NODE || child.nodeValue.trim()) : Array.from(node.childNodes);
  const children = nodes.map((child, index) => nodeToReact(child, `${key}-${index}`));
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  return createElement(tag, props, ...(voidTags.has(tag) ? [] : children));
}

export function htmlToReact(markup) {
  const template = document.createElement('template');
  template.innerHTML = markup;
  return Array.from(template.content.childNodes).map((node, index) => nodeToReact(node, `html-${index}`));
}


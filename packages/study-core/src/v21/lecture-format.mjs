export function topic(title, englishTitle, pages, tip, body, treeMode = null) {
  return { title, englishTitle, pages, tip, body, treeMode };
}

export function worked(title, steps, { lab = '', task = '' } = {}) {
  return `<template data-example data-lab="${lab}"><h4>${title}</h4>
    <p data-example-task>${task || title}</p>
    <ol>${steps.map(step => `<li>${step}</li>`).join('')}</ol></template>`;
}

export function fast(body) {
  return `<template data-example-tip>${body}</template>`;
}

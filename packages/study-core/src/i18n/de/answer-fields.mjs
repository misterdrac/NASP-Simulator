export const escape = raw => String(raw).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function renderField(field, index, draft, itemIndex, kind) {
  const id = 'answer-' + itemIndex + '-' + index;
  const answer = draft.answers[index];
  if (field.type === 'text') {
    return '<div class="proof-field"><label for="' + id + '">' + field.label + '</label>'
      + '<textarea id="' + id + '" data-index="' + index + '" rows="8" maxlength="3000">\n' + escape(answer) + '</textarea></div>';
  }
  if (field.type === 'number') {
    return '<div class="numeric-field"><label for="' + id + '">' + field.label + '</label>'
      + '<input id="' + id + '" data-index="' + index + '" type="text" inputmode="' + (field.decimals ? 'decimal' : 'text')
      + '" placeholder="' + (field.decimals ? 'Zahl oder Bruch' : 'Zahl eingeben')
      + '" autocomplete="off" spellcheck="false" maxlength="24" value="' + escape(answer) + '">'
      + (field.decimals ? '<small>Du kannst einen Bruch eingeben oder auf zwei Dezimalstellen runden.</small>' : '') + '</div>';
  }
  const multi = field.type === 'multi';
  const type = multi ? 'checkbox' : 'radio';
  const choices = field.options.map((option, optionIndex) => {
    const checked = multi ? answer.includes(optionIndex) : answer === optionIndex;
    return '<label class="choice"><input data-index="' + index + '" type="' + type
      + '" name="' + id + '" value="' + optionIndex + '"' + (checked ? ' checked' : '') + '><span>'
      + (kind === 'theory' ? escape(option) : option) + '</span></label>';
  }).join('');
  const none = multi ? '<label class="choice"><input type="checkbox" name="' + id + '" data-index="' + index
    + '" data-empty-choice' + (draft.checkedFields[index] && !answer.length ? ' checked' : '')
    + '><span>Keine der angebotenen Optionen</span></label>' : '';
  return '<fieldset class="choice-field"><legend>' + field.label + '</legend><div class="choices">' + choices + none + '</div>'
    + (multi ? '<small>Du kannst mehrere der angebotenen Optionen auswählen.</small>' : '') + '</fieldset>';
}

export function readAnswer(target, card, draft) {
  const index = Number(target.dataset.index);
  if (target.type === 'checkbox') {
    const options = [...card.querySelectorAll('input[data-index="' + index + '"]')];
    const none = options.find(option => option.hasAttribute('data-empty-choice'));
    if (target === none && none.checked) {
      for (const option of options) if (option !== none) option.checked = false;
    } else if (target !== none && target.checked) {
      none.checked = false;
    }
    draft.answers[index] = options.filter(option => option !== none && option.checked).map(option => Number(option.value));
    draft.checkedFields[index] = none.checked;
  } else {
    draft.answers[index] = target.type === 'radio' ? Number(target.value) : target.value;
  }
}

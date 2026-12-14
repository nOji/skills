export const english = {
  by:'Requested by', assistant:'An AI assistant can clarify questions and may ask for more detail.',
  manual:'Automatic alerts are unavailable. You may need to contact the person who sent this link.',
  overview:'Questions', start:'Start', next:'Continue', back:'Back', review:'Review answers',
  theme:'Switch appearance', intro:'Introduction', of:'of', question:'Question', details:'More context',
  comment:'Add a note', files:'Attachments', attach:'Attach files', remove:'Remove', max:'Up to 20 MB per file',
  more:'More', other:'Something else', unknown:'I can’t answer', standard:'Use the options above', explain:'Tell us more',
  clarify:'Ask for clarification', send:'Send question', waiting:'Waiting for clarification',
  withdraw:'Withdraw request', you:'You', ai:'AI assistant', copyAsk:'Copy request',
  blocked:'Please wait for clarification or withdraw your request before submitting.',
  copied:'Copied', copy:'Copy all responses', copyHint:'Files are listed by name. Share them separately when copying.',
  confirm:'Check your answers', confirmHint:'You can still make changes. Submit when you’re ready.',
  submit:'Confirm and submit', edit:'Edit', missing:'Needs an answer', sending:'Sending…',
  received:'Answers received', patience:'Your answers are saved. The assistant will check them and may ask a follow-up. You can return with this link.',
  chime:'Keep this tab open for a sound when there’s news.', follow:'Follow-up', response:'A clarification is ready.',
  done:'Thank you!', goodbye:'Everything is settled. You can close this tab.',
  error:'Couldn’t save. Check the connection, file formats and answers, then try again.',
  invalid:'This link is invalid or has expired.', changed:'The questions were updated. Please check your answers.',
  save:'Saved on this device', storage:'Draft storage unavailable. Keep this page open.',
  offline:'Connection lost. Retrying…', upload:'Unsupported or oversized file.',
  replaceFile:'Remove this file and attach a supported copy. For text, CSV or TSV, save as UTF-8.',
  close:'Close', from:'From', to:'To', rank:'Confirm this order', moveUp:'Move up', moveDown:'Move down',
  choose:'Select an answer', chooseMany:'Choose all that apply', answer:'Your answer', retry:'Try again',
  updated:'Follow-up questions are ready.', discard:'Discard draft', discardConfirm:'Delete answers and files saved on this device?',
  device:'Drafts are saved in this browser.', savedOrder:'Order confirmed', optional:'Optional', unanswered:'Unanswered'
}
export function language(deck) {
  return {...english,...deck.strings}
}

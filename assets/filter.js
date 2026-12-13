const filters = document.querySelector('.filters')
if (filters) {
  const params = new URLSearchParams(location.search)
  const language = document.querySelector('.lang a')
  const alternate = language.getAttribute('href')
  function setTopic(topic) {
    if (![...filters.children].some(b => b.dataset.topic === topic)) topic = ''
    for (const button of filters.children) button.setAttribute('aria-pressed', button.dataset.topic === topic)
    for (const section of document.querySelectorAll('.group')) {
      for (const row of section.querySelectorAll('.row')) row.hidden = !!topic && row.dataset.topic !== topic
      section.hidden = !section.querySelector('.row:not([hidden])')
    }
    language.href = alternate + (topic ? '?topic=' + encodeURIComponent(topic) : '')
  }
  for (const button of filters.children) button.onclick = () => setTopic(button.dataset.topic)
  filters.hidden = false
  setTopic(params.get('topic'))
}

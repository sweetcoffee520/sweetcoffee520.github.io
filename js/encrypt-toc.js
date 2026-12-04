// 加密文章解密后，根据正文标题生成侧边栏目录（目录在网页里原本是空的，避免泄漏标题）。
// 要在 Butterfly 自己的解密处理之前运行，Butterfly 随后会给目录绑定点击和滚动高亮。
window.addEventListener('hexo-blog-decrypt', function () {
  var box = document.querySelector('#card-toc .toc-content.toc-div-class')
  var article = document.getElementById('article-container')
  if (!box || !article) return
  var heads = article.querySelectorAll('h1[id],h2[id],h3[id],h4[id],h5[id],h6[id]')
  if (!heads.length) return
  var levels = [].map.call(heads, function (h) { return +h.tagName[1] })
  var min = Math.min.apply(null, levels)
  var root = document.createElement('ol'); root.className = 'toc'
  var stack = [{ list: root, level: min - 1, li: null }]
  var counters = []
  heads.forEach(function (h, i) {
    var lv = levels[i]
    while (stack.length > 1 && stack[stack.length - 1].level >= lv) stack.pop()
    var parent = stack[stack.length - 1]
    var list = parent.list
    if (parent.li) {
      list = parent.li.querySelector(':scope > ol') || parent.li.appendChild(Object.assign(document.createElement('ol'), { className: 'toc-child' }))
    }
    var depth = stack.length - 1
    counters.length = depth + 1
    counters[depth] = (counters[depth] || 0) + 1
    var li = document.createElement('li'); li.className = 'toc-item toc-level-' + lv
    var a = document.createElement('a'); a.className = 'toc-link'; a.href = '#' + encodeURI(h.id)
    var num = document.createElement('span'); num.className = 'toc-number'; num.textContent = counters.join('.') + '.'
    var text = document.createElement('span'); text.className = 'toc-text'; text.textContent = h.textContent.trim()
    a.append(num, ' ', text); li.appendChild(a); list.appendChild(li)
    stack.push({ list: list, level: lv, li: li })
  })
  box.innerHTML = ''
  box.appendChild(root)
  box.style.display = ''
})

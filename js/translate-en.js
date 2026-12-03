/* 中英切换：右下角设置按钮里加一个「EN / 中」按钮（替代主题自带的简繁切换）
 *
 * 翻译用的是 translate.js（source/lib/translate/，MIT 协议，v4.0.0），
 * 调用微软 Edge 浏览器的免费翻译接口，不需要 key，国内也能访问。
 * - 库文件较大（约 500KB），只在点按钮、或者上次选了英文时才加载，平时不加载
 * - 选择会记住（localStorage），换页（pjax）后自动继续翻译，和原来的简繁切换一样
 */
(() => {
  const KEY = 'blog-lang' // 'en' 或者不存在
  const LIB = '/lib/translate/translate.js'
  let loading = null

  const isEn = () => localStorage.getItem(KEY) === 'en'

  const loadLib = () => {
    if (window.translate && window.translate.execute) return Promise.resolve(window.translate)
    if (loading) return loading
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = LIB
      s.onload = () => {
        const t = window.translate
        t.language.setLocal('chinese_simplified')
        t.service.use('client.edge') // 直接用 Edge 的翻译接口
        // 不向 translate.js 作者的服务器发版本检查和测速请求
        t.request.api.init = ''
        t.request.api.connectTest = ''
        t.selectLanguageTag.show = false // 不要它自带的语言下拉框
        // 不翻译的部分：公式、歌单、本按钮（代码块默认就不翻译）
        t.ignore.class.push('katex', 'aplayer')
        t.ignore.id.push('music-holder', 'translateEnLink')
        t.listener.start() // 动态出现的文字（看板娘对话等）也翻译
        resolve(t)
      }
      s.onerror = () => { loading = null; reject(new Error('translate.js 加载失败')) }
      document.head.appendChild(s)
    })
    return loading
  }

  const updateButton = () => {
    const btn = document.getElementById('translateEnLink')
    if (!btn) return
    btn.textContent = isEn() ? '中' : 'EN'
    btn.title = isEn() ? '切换回中文' : 'Translate to English'
  }

  // 按钮放在 #rightside-config-hide 里（pjax 换页时会被替换，所以每次换页后都要重新加）
  const addButton = () => {
    const box = document.getElementById('rightside-config-hide')
    if (!box || document.getElementById('translateEnLink')) return updateButton()
    const btn = document.createElement('button')
    btn.id = 'translateEnLink'
    btn.type = 'button'
    // 放在原来「繁」按钮的位置：阅读模式之后、深色模式之前
    const before = document.getElementById('darkmode')
    if (before && before.parentNode === box) box.insertBefore(btn, before)
    else box.appendChild(btn)
    updateButton()
  }

  const toggle = async () => {
    const toEn = !isEn()
    if (toEn) localStorage.setItem(KEY, 'en')
    else localStorage.removeItem(KEY)
    updateButton()
    try {
      const t = await loadLib()
      t.changeLanguage(toEn ? 'english' : 'chinese_simplified')
    } catch (e) {
      console.error(e)
      localStorage.removeItem(KEY)
      updateButton()
      if (window.btf && btf.snackbarShow) btf.snackbarShow('翻译功能加载失败，请稍后再试')
    }
  }

  // #rightside 本身不会被 pjax 替换，点击事件挂在它上面
  const bindClick = () => {
    const rightside = document.getElementById('rightside')
    if (!rightside) return
    rightside.addEventListener('click', e => {
      if (e.target.closest('#translateEnLink')) toggle()
    })
  }

  // 第一次（页面打开时）用 changeLanguage 设定目标语言；之后换页只需对新内容执行翻译
  let started = false
  const translatePage = () => {
    if (!isEn()) return
    loadLib().then(t => {
      if (!started || t.to !== 'english') t.changeLanguage('english')
      else t.execute()
      started = true
    }).catch(console.error)
  }

  const init = () => {
    bindClick()
    addButton()
    translatePage()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()

  document.addEventListener('pjax:complete', () => {
    addButton()
    translatePage()
  })
})()

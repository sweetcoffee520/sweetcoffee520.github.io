/* 中英切换（替代主题自带的简繁切换）
 *
 * 翻译用的是 translate.js（source/lib/translate/，MIT 协议，v4.0.0），
 * 调用微软 Edge 浏览器的免费翻译接口，不需要 key，国内也能访问。
 * - 右下角常驻一个「EN / 中」按钮（和回到顶部按钮在一起，不用点齿轮展开）
 * - 浏览器语言不是中文的访客，第一次打开时自动翻成英文，并在左下角提示一下，
 *   提示里可以一键切回中文；访客自己切换过之后，就一直按他的选择来
 * - 库文件较大（约 500KB），只在需要翻译时才加载，中文访客平时不加载
 * - 选择会记住（localStorage），换页（pjax）后自动继续翻译
 */
(() => {
  const KEY = 'blog-lang' // 'en' / 'zh'：访客自己选过；不存在：按浏览器语言决定
  const LIB = '/lib/translate/translate.js'
  let loading = null
  let started = false // 当前页面是否已经开始英文翻译

  // 浏览器首选语言是否是中文
  const browserIsZh = () => {
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']
    return /^zh\b/i.test(langs[0] || '')
  }

  const chosen = () => localStorage.getItem(KEY)
  const isEn = () => chosen() === 'en' || (!chosen() && !browserIsZh())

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
        // 不翻译的部分：公式、歌单、本按钮、提示条（代码块默认就不翻译）
        t.ignore.class.push('katex', 'aplayer')
        t.ignore.id.push('music-holder', 'translateEnLink', 'translate-toast')
        t.listener.start() // 动态出现的文字（看板娘对话等）也翻译
        resolve(t)
      }
      s.onerror = () => { loading = null; reject(new Error('translate.js 加载失败')) }
      document.head.appendChild(s)
    })
    return loading
  }

  // ---------- 左下角提示条（样式在 source/css/custom.css） ----------
  let toastTimer = null
  const toast = (html, ms = 8000) => {
    let el = document.getElementById('translate-toast')
    if (!el) {
      el = document.createElement('div')
      el.id = 'translate-toast'
      document.body.appendChild(el) // 放在 body 下，不会被 pjax 替换
    }
    el.innerHTML = html
    el.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => el.classList.remove('show'), ms)
  }

  // ---------- 按钮 ----------
  const updateButton = () => {
    const btn = document.getElementById('translateEnLink')
    if (!btn) return
    btn.textContent = isEn() ? '中' : 'EN'
    btn.title = isEn() ? '切换回中文 (View in Chinese)' : 'Translate to English'
  }

  // 按钮放在常驻显示的 #rightside-config-show 里、齿轮按钮的上面
  // （pjax 换页时这一块会被替换，所以每次换页后都要重新加）
  const addButton = () => {
    const box = document.getElementById('rightside-config-show')
    if (!box || document.getElementById('translateEnLink')) return updateButton()
    const btn = document.createElement('button')
    btn.id = 'translateEnLink'
    btn.type = 'button'
    box.prepend(btn)
    updateButton()
  }

  const switchTo = async lang => {
    localStorage.setItem(KEY, lang)
    updateButton()
    try {
      const t = await loadLib()
      t.changeLanguage(lang === 'en' ? 'english' : 'chinese_simplified')
      started = lang === 'en'
    } catch (e) {
      console.error(e)
      if (lang === 'en') {
        localStorage.removeItem(KEY)
        updateButton()
        toast('翻译功能加载失败，请稍后再试 / Translation failed to load, please try again later.', 5000)
      }
    }
  }

  // 点击事件挂在 document 上，pjax 换页后依然有效
  const bindClick = () => {
    document.addEventListener('click', e => {
      if (e.target.closest('#translateEnLink')) switchTo(isEn() ? 'zh' : 'en')
      if (e.target.closest('#translate-toast .to-zh')) {
        e.preventDefault()
        document.getElementById('translate-toast').classList.remove('show')
        switchTo('zh')
      }
    })
  }

  // 第一次（页面打开时）用 changeLanguage 设定目标语言；之后换页只需对新内容执行翻译
  const translatePage = () => {
    if (!isEn()) return
    const auto = !chosen() && !started // 访客没选过，是按浏览器语言自动翻译的
    loadLib().then(t => {
      if (!started || t.to !== 'english') t.changeLanguage('english')
      else t.execute()
      started = true
      if (auto) toast('Translated to English automatically. <a href="#" class="to-zh">查看中文原文 / View original</a>')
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

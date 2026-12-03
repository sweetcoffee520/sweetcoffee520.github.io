// 不蒜子访客统计超过 8 秒没返回（服务慢，或被浏览器插件/防跟踪拦截）时，
// 把一直转圈的图标换成「--」。之后如果统计结果到了，不蒜子会照常把数字填进去。
(function () {
  var timer
  function check () {
    clearTimeout(timer)
    timer = setTimeout(function () {
      document.querySelectorAll('[id^="busuanzi_value_"]').forEach(function (el) {
        if (el.querySelector('.fa-spinner')) {
          el.textContent = '--'
          el.title = '访客统计暂时无法加载'
        }
      })
    }, 8000)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check)
  else check()
  document.addEventListener('pjax:complete', check)
})()

// 加密文章用浏览器保存的密钥自动解密后，插件会在正文上方放一个「忘记已保存的密钥」按钮
// （文字是插件内置的，配置里改不了）。这里把它改成「锁定」：
// 点击后插件照常删除保存的密钥，然后重新加载页面，文章回到需要输入密码的状态。
window.addEventListener('hexo-blog-decrypt', function () {
  document.querySelectorAll('.hbe-forget-button').forEach(function (btn) {
    if (btn.dataset.lock) return
    btn.dataset.lock = '1'
    btn.textContent = '加密文章'
    btn.title = '锁定这篇文章，下次查看需要重新输入密码'
    // 插件自己的点击处理（删除密钥）先执行，这里随后刷新页面
    btn.addEventListener('click', function () {
      location.reload()
    })
  })
})

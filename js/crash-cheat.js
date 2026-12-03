/* 崩溃欺骗：切到别的标签页时修改网页标题 */
/* 标题在离开时读取，这样 pjax 切换页面后恢复的也是当前页面的标题 */
(function () {
    var originTitle = document.title;
    var titleTime;
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            clearTimeout(titleTime);
            if (document.title.indexOf('骗你的啦~') === -1) originTitle = document.title;
            document.title = '╭(°A°`)╮ 页面崩溃啦 ~';
        } else {
            document.title = '(ฅ>ω<*ฅ) 骗你的啦~' + originTitle;
            titleTime = setTimeout(function () {
                document.title = originTitle;
            }, 2000);
        }
    });
})();

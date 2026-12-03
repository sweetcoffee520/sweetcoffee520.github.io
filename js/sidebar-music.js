/* 把歌单播放器放进侧边栏的“音乐”卡片，并在 pjax 切换页面时保住它 */
/* Butterfly 换页时会整体替换 #body-wrap（侧边栏也在里面）。 */
/* 播放器平时住在页面底部的隐藏容器 #music-holder 里： */
/* 页面加载或换页完成后移进侧边栏，换页开始前先移回容器，播放器和音乐都不受影响。 */
(function () {
  var holder = document.getElementById('music-holder');
  if (!holder) return;
  var player = holder.querySelector('.aplayer');

  function placeInSidebar() {
    var slot = document.getElementById('sidebar-music-slot');
    // 没有侧边栏的页面：留在隐藏容器里，音乐照常播放
    (slot || holder).appendChild(player);
  }

  document.addEventListener('DOMContentLoaded', placeInSidebar);
  document.addEventListener('pjax:send', function () { holder.appendChild(player); });
  document.addEventListener('pjax:complete', placeInSidebar);
})();

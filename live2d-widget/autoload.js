/*!
 * Live2D Widget 1.0.1
 * https://github.com/stevenjoezhang/live2d-widget
 *
 * 本博客的加载脚本（在官方 dist/autoload.js 的基础上修改）。
 * 文件来源：npm 包 live2d-widgets@1.0.1 的 dist 目录；升级时替换
 * waifu-tips.js、live2d.min.js、chunk/，再对照官方 waifu.css / waifu-tips.json 合并改动。
 */

// 看板娘的脚本和样式放在博客自己的 /live2d-widget/ 目录
const live2d_path = '/live2d-widget/';

// 模型清单在 waifu-tips.json 的 models 里（工具栏「换模型」按这个顺序切换），
// 模型文件都通过 jsDelivr 加载，不放进博客：
//   - 小狗 Wanko、小黑猫 Hijiki、小白猫 Tororo：npm 包 live2d-widget-model-*
//   - 其他角色：fghrsh/live2d_api 仓库
// 默认模型：0 号小狗 Wanko（编号从 0 开始，对应 models 里的顺序）
const DEFAULT_MODEL_ID = 0;
const DEFAULT_TEXTURE_ID = 0;
// 改了默认模型、想让老访客也换过来时，把这个数字加 1
const WAIFU_VERSION = '2';

function loadExternalResource(url, type) {
  return new Promise((resolve, reject) => {
    let tag;
    if (type === 'css') {
      tag = document.createElement('link');
      tag.rel = 'stylesheet';
      tag.href = url;
    } else if (type === 'js') {
      tag = document.createElement('script');
      tag.type = 'module';
      tag.src = url;
    }
    if (tag) {
      tag.onload = () => resolve(url);
      tag.onerror = () => reject(url);
      document.head.appendChild(tag);
    }
  });
}

(async () => {
  // 手机上不显示
  if (screen.width < 768) return;

  // 浏览器会记住访客上次选的模型。模型清单或默认模型变了时，重置成默认，避免看到错乱的模型。
  if (localStorage.getItem('waifu-version') !== WAIFU_VERSION) {
    localStorage.setItem('modelId', String(DEFAULT_MODEL_ID));
    localStorage.setItem('modelTexturesId', String(DEFAULT_TEXTURE_ID));
    localStorage.setItem('waifu-version', WAIFU_VERSION);
  }

  // 让模型地址支持 “index.json#textures=编号”：从模型目录的 textures.cache 里取第几套衣服。
  // fghrsh 的 22、33、Pio、Tia 各有几十到上百套衣服，这样不用把模型文件放进博客也能指定穿哪套。
  const originalFetch = window.fetch;
  window.fetch = async function(input, init) {
    const url = typeof input === 'string' ? input : '';
    const match = url.match(/^(.*\/)index\.json#textures=(\d+)$/);
    if (!match) return originalFetch.call(this, input, init);
    const [, dir, id] = match;
    const [model, textures] = await Promise.all([
      originalFetch(dir + 'index.json').then(r => r.json()),
      originalFetch(dir + 'textures.cache').then(r => r.json())
    ]);
    const chosen = textures[Number(id)];
    if (chosen) model.textures = typeof chosen === 'string' ? [chosen] : chosen;
    return new Response(JSON.stringify(model), { headers: { 'Content-Type': 'application/json' } });
  };

  // 工具栏的「信息」按钮：官方是新开 GitHub 页面，这里改成在当前页打开「关于我」
  // （开了 pjax 就无刷新跳转，音乐不中断）。在捕获阶段拦截，官方的处理就不会执行。
  document.addEventListener('click', e => {
    if (!e.target.closest || !e.target.closest('#waifu-tool-info')) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    if (window.pjax && typeof window.pjax.loadUrl === 'function') window.pjax.loadUrl('/about/');
    else location.href = '/about/';
  }, true);

  // 避免模型图片跨域问题
  const OriginalImage = window.Image;
  window.Image = function(...args) {
    const img = new OriginalImage(...args);
    img.crossOrigin = 'anonymous';
    return img;
  };
  window.Image.prototype = OriginalImage.prototype;

  await Promise.all([
    loadExternalResource(live2d_path + 'waifu.css', 'css'),
    loadExternalResource(live2d_path + 'waifu-tips.js', 'js')
  ]);

  // 配置项说明见 https://github.com/stevenjoezhang/live2d-widget#配置
  initWidget({
    waifuPath: live2d_path + 'waifu-tips.json',
    cubism2Path: live2d_path + 'live2d.min.js',
    // 现在的模型都是 Cubism 2 的，用不到 Cubism 5；换成新版模型时才会加载它
    cubism5Path: 'https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js',
    modelId: DEFAULT_MODEL_ID,
    // 不加载纸飞机小游戏（asteroids）
    tools: ['hitokoto', 'switch-model', 'switch-texture', 'photo', 'info', 'quit'],
    logLevel: 'warn',
    drag: false,
  });
})();

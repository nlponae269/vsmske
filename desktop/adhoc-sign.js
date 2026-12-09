/* macOS: подпись «ad-hoc» (без платного аккаунта Apple) после упаковки и до сборки .dmg.
   Без подписи на Mac с M1/M2/M3 программа «повреждена» и не открывается; с ней macOS только спросит «Открыть всё равно». */
const { execFileSync } = require('child_process');
const path = require('path');

exports.default = async ctx => {
  if (ctx.electronPlatformName !== 'darwin' || /-temp$/.test(ctx.appOutDir)) return;   // временные x64/arm64 перед склейкой не трогаем
  const app = path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + '.app');
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' });
  execFileSync('codesign', ['--verify', '--deep', '--strict', '--verbose=2', app], { stdio: 'inherit' });
  console.log('ad-hoc подпись готова:', app);
};

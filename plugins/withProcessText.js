// "اسأل هامش" في قايمة تحديد النص (PROCESS_TEXT) — جوه هامش وفي أي تطبيق تاني (كروم، واتساب…).
// بنضيف Activity شفّافة صغيرة بتاخد النص المحدد وتفتح هامش على /ask?sel=… وبعدين تقفل نفسها.
const fs = require('fs');
const path = require('path');
const { withAndroidManifest, withDangerousMod, AndroidConfig } = require('expo/config-plugins');

const NAME = 'ProcessTextActivity';
const LABEL = 'اسأل هامش';

const java = (pkg) => `package ${pkg};

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;

public class ${NAME} extends Activity {
  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    try {
      Intent in = getIntent();
      CharSequence raw = in == null ? null : in.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT);
      String text = raw == null ? "" : raw.toString().trim();
      if (text.length() > 1500) text = text.substring(0, 1500);
      if (text.length() > 0) {
        Uri uri = Uri.parse("hamesh://ask?sel=" + Uri.encode(text) + "&t=" + System.currentTimeMillis());
        Intent open = new Intent(Intent.ACTION_VIEW, uri);
        open.setPackage(getPackageName());
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(open);
      }
    } catch (Exception e) {
      // مفيش حاجة نعملها — نقفل بس
    }
    finish();
  }
}
`;

module.exports = function withProcessText(config) {
  config = withAndroidManifest(config, (cfg) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    app.activity = app.activity || [];
    if (!app.activity.some((a) => a.$['android:name'] === `.${NAME}`)) {
      app.activity.push({
        $: {
          'android:name': `.${NAME}`,
          'android:label': LABEL,
          'android:exported': 'true',
          'android:theme': '@android:style/Theme.Translucent.NoTitleBar',
          'android:excludeFromRecents': 'true',
          'android:noHistory': 'true',
          'android:taskAffinity': '',
        },
        'intent-filter': [{
          action: [{ $: { 'android:name': 'android.intent.action.PROCESS_TEXT' } }],
          category: [{ $: { 'android:name': 'android.intent.category.DEFAULT' } }],
          data: [{ $: { 'android:mimeType': 'text/plain' } }],
        }],
      });
    }
    return cfg;
  });

  return withDangerousMod(config, ['android', async (cfg) => {
    const pkg = cfg.android?.package;
    if (!pkg) throw new Error('withProcessText: android.package is required');
    const dir = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'main', 'java', ...pkg.split('.'));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${NAME}.java`), java(pkg));
    return cfg;
  }]);
};

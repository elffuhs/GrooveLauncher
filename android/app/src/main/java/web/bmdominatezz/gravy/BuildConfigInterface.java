package web.bmdominatezz.gravy;

import android.content.Context;
import android.webkit.JavascriptInterface;

public class BuildConfigInterface {
    public BuildConfigInterface(Context context) {
    }

    @JavascriptInterface
    public String getAppVersion() {
        return BuildConfig.VERSION_NAME;
    }
}

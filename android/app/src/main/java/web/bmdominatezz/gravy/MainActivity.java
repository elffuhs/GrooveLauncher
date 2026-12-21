package web.bmdominatezz.gravy;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ComponentCallbacks;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.util.Log;
import android.webkit.ValueCallback;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.constraintlayout.widget.ConstraintLayout;
import androidx.core.graphics.Insets;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.HashMap;
import java.util.Map;

import web.bmdominatezz.gravy.IconPack.IconPack;
import web.bmdominatezz.gravy.IconPack.IconPackManager;

public class MainActivity extends AppCompatActivity {
    private static MainActivity instance;

    public static MainActivity getInstance() {
        return instance;
    }

    public WebEvents webEvents;
    public GrooveWebView webView;
    public PackageManager packageManager;
    private Handler handler;
    private Runnable pauseRunnable;
    public final static String TAG = "groovelauncher2";
    Boolean activityPaused = false;
    public Boolean activityDispatchEvent = true;
    public Boolean activityDispatchHomeEvent = true;
    SystemEvents systemEvents;
    public static final int INPUT_FILE_REQUEST_CODE = 1;
    public static final int FILECHOOSER_RESULTCODE = 1;
    public ValueCallback<Uri> mUploadMessage;
    public Uri mCapturedImageURI = null;
    public ValueCallback<Uri[]> mFilePathCallback;
    public String mCameraPhotoPath;
    public boolean isAppReady = false;
    public NotificationDelegate notificationDelegate;
    public IconPackManager iconPackManager;
    public String iconPack = "";
    public IconPack iconPackInstance;
    public Map<String, String> iconPackPerApp;

    @Override
    protected void onPause() {
        pauseRunnable = new Runnable() {
            @Override
            public void run() {
                activityPaused = true;
                if (activityDispatchEvent) {
                    webEvents.dispatchEvent(WebEvents.events.activityPause, null);
                }
                Log.d(TAG, "onPause");
            }
        };
        handler.postDelayed(pauseRunnable, 10);
        super.onPause();
    }

    @Override
    protected void onResume() {
        if (pauseRunnable != null) {
            handler.removeCallbacks(pauseRunnable);
            if (activityPaused) {
                if (activityDispatchEvent) {
                    webEvents.dispatchEvent(WebEvents.events.activityResume, null);
                }
                activityPaused = false;
            }
            if (activityDispatchHomeEvent) {
                webEvents.dispatchEvent(WebEvents.events.homeButtonPress, null);
            }
            Log.d(TAG, "homeButtonPress");
        } else {
            if (activityDispatchEvent) {
                webEvents.dispatchEvent(WebEvents.events.activityResume, null);
            }
            activityPaused = false;
            Log.d(TAG, "onResume");
        }
        super.onResume();
    }

    @SuppressLint("MissingSuperCall")
    @Override
    public void onBackPressed() {
        webEvents.dispatchEvent(WebEvents.events.backButtonPress, null);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        notificationDelegate = new NotificationDelegate(this);
        instance = this;
        SplashScreen splashScreen = SplashScreen.installSplashScreen(this);
        splashScreen.setOnExitAnimationListener(splashScreenView -> {
            new Handler().postDelayed(() -> splashScreenView.remove(), 100);
        });
        splashScreen.setKeepOnScreenCondition(() -> !isAppReady);

        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_main);

        iconPackManager = new IconPackManager();
        iconPackManager.setContext(this);
        iconPackPerApp = new HashMap<>();
        packageManager = getPackageManager();
        handler = new Handler();
        systemEvents = new SystemEvents(this);

        webView = new GrooveWebView(this);
        webView.setLayoutParams(new ConstraintLayout.LayoutParams(
                ConstraintLayout.LayoutParams.MATCH_PARENT,
                ConstraintLayout.LayoutParams.MATCH_PARENT));
        ConstraintLayout mainLayout = findViewById(R.id.main);
        mainLayout.addView(webView);
        webView.init(packageManager, this);
        webEvents = webView.webEvents;

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            webEvents.dispatchEvent(WebEvents.events.systemInsetsChange, null);
            webView.lastInsets = systemBars;
            return insets;
        });

        getResources().getConfiguration().uiMode &= Configuration.UI_MODE_NIGHT_MASK;
        String theme = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES ? "dark" : "light";
        Log.d("ThemeChange", "System theme changed: " + theme);
        try {
            webEvents.dispatchEvent(WebEvents.events.systemThemeChange, new JSONObject().put("theme", theme));
        } catch (JSONException ignored) {
        }

        getApplicationContext().registerComponentCallbacks(new ComponentCallbacks() {
            @Override
            public void onConfigurationChanged(@NonNull Configuration newConfig) {
                String theme = (newConfig.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES ? "dark" : "light";
                Log.d("ThemeChange", "System theme changed: " + theme);
                try {
                    webEvents.dispatchEvent(WebEvents.events.systemThemeChange, new JSONObject().put("theme", theme));
                } catch (JSONException ignored) {
                }
            }

            @Override
            public void onLowMemory() {
            }
        });
    }

    Handler activityDispatchEventTimeout;

    public void activityDispatchEventAutoTimeout() {
        Log.d(TAG, "activityDispatchEventAutoTimeout: false");
        activityDispatchHomeEvent = false;
        activityDispatchEvent = false;
        if (activityDispatchEventTimeout != null) {
            TimerUtils.clearTimeout(activityDispatchEventTimeout);
        }
        TimerUtils.setTimeout(new Runnable() {
            @Override
            public void run() {
                activityDispatchHomeEvent = true;
                activityDispatchEvent = true;
                Log.d(TAG, "activityDispatchEventAutoTimeout: true");
            }
        }, 100);
    }

    @Override
    public void onActivityResult(int requestCode, int resultCode, Intent data) {
        Log.d(TAG, "onActivityResult");
        activityDispatchEventAutoTimeout();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            if (requestCode != INPUT_FILE_REQUEST_CODE || mFilePathCallback == null) {
                super.onActivityResult(requestCode, resultCode, data);
                return;
            }
            Uri[] results = null;
            if (resultCode == Activity.RESULT_OK) {
                if (data == null) {
                    if (mCameraPhotoPath != null) {
                        results = new Uri[]{Uri.parse(mCameraPhotoPath)};
                    }
                } else {
                    String dataString = data.getDataString();
                    if (dataString != null) {
                        results = new Uri[]{Uri.parse(dataString)};
                    }
                }
            }
            mFilePathCallback.onReceiveValue(results);
            mFilePathCallback = null;
        } else if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.KITKAT) {
            if (requestCode != FILECHOOSER_RESULTCODE || mUploadMessage == null) {
                super.onActivityResult(requestCode, resultCode, data);
                return;
            }
            if (requestCode == FILECHOOSER_RESULTCODE) {
                if (mUploadMessage == null) {
                    return;
                }
                Uri result = null;
                try {
                    if (resultCode != RESULT_OK) {
                        result = null;
                    } else {
                        result = data == null ? mCapturedImageURI : data.getData();
                    }
                } catch (Exception e) {
                    Toast.makeText(getApplicationContext(), "activity :" + e, Toast.LENGTH_LONG).show();
                }
                mUploadMessage.onReceiveValue(result);
                mUploadMessage = null;
            }
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (systemEvents != null) {
            systemEvents.onDestroy();
            systemEvents = null;
        }
    }

    @Override
    public boolean onCreateThumbnail(Bitmap outBitmap, Canvas canvas) {
        String response = "1";
        try {
            response = new JSONObject(webView.evaluateJavascriptSync("GrooveBoard.backendMethods.serveConfig()")).optString("theme", "1");
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

        Bitmap blackBitmap = Bitmap.createBitmap(outBitmap.getWidth(), outBitmap.getHeight(), Bitmap.Config.ARGB_8888);
        blackBitmap.eraseColor("1".equals(response) ? Color.BLACK : Color.WHITE);
        canvas.drawBitmap(blackBitmap, 0, 0, null);
        return true;
    }

    @Override
    protected void onNewIntent(@NonNull Intent intent) {
        super.onNewIntent(intent);
        Uri data = intent.getData();
        if (data != null) {
            try {
                handleGrooveUrl(data.toString());
            } catch (JSONException ignored) {
                Toast.makeText(this, "Error parsing URL", Toast.LENGTH_SHORT).show();
            }
        }
    }

    private void handleGrooveUrl(String url) throws JSONException {
        JSONObject argument = new JSONObject();
        argument.put("url", url);
        webEvents.dispatchEvent(WebEvents.events.deepLink, argument);
    }
}

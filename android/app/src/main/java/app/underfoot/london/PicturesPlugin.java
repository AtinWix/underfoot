package app.underfoot.london;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;

/** Saves wallpaper pictures to the phone's photos and offers them to the system's "Set as" screen. */
@CapacitorPlugin(name = "Pictures")
public class PicturesPlugin extends Plugin {

    @PluginMethod
    public void save(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.reject("This needs Android 10 or newer.");
            return;
        }
        String data = call.getString("data");
        if (data == null) {
            call.reject("No picture.");
            return;
        }
        ContentResolver resolver = getContext().getContentResolver();
        Uri uri = null;
        try {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Images.Media.DISPLAY_NAME, call.getString("name", "Underfoot.jpg"));
            values.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
            values.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Underfoot");
            values.put(MediaStore.Images.Media.IS_PENDING, 1);
            uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
            try (OutputStream out = resolver.openOutputStream(uri)) {
                out.write(Base64.decode(data, Base64.DEFAULT));
            }
            values.clear();
            values.put(MediaStore.Images.Media.IS_PENDING, 0);
            resolver.update(uri, values, null, null);
            call.resolve(new JSObject().put("uri", uri.toString()));
        } catch (Exception e) {
            if (uri != null) resolver.delete(uri, null, null);
            call.reject("Is the phone's storage full?", e);
        }
    }

    @PluginMethod
    public void use(PluginCall call) {
        String uri = call.getString("uri");
        if (uri == null) {
            call.reject("No picture.");
            return;
        }
        try {
            Intent intent = new Intent(Intent.ACTION_ATTACH_DATA)
                .setDataAndType(Uri.parse(uri), "image/jpeg")
                .putExtra("mimeType", "image/jpeg")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(intent, "Set as wallpaper"));
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not open the wallpaper screen.", e);
        }
    }
}

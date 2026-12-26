package com.lustmod.panel;

import android.app.Service;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.IBinder;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

public class FloatingPanelService extends Service {
    private WindowManager windowManager;
    private View panel;
    private WindowManager.LayoutParams params;
    private int pink = Color.rgb(244, 76, 160);
    private LinearLayout content;
    private String activePage = "Beranda";
    private int savedX, savedY;
    private float touchX, touchY;

    @Override public void onCreate() {
        super.onCreate();
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        buildPanel();
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (panel != null && panel.getParent() == null) windowManager.addView(panel, params);
        return START_NOT_STICKY;
    }

    private void buildPanel() {
        int type = Build.VERSION.SDK_INT >= 26
                ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                : WindowManager.LayoutParams.TYPE_PHONE;
        params = new WindowManager.LayoutParams(dp(350), dp(470), type,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                        | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                        | WindowManager.LayoutParams.FLAG_BLUR_BEHIND,
                PixelFormat.TRANSLUCENT);
        params.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        params.x = 0;
        params.y = dp(70);
        if (Build.VERSION.SDK_INT >= 31) params.setBlurBehindRadius(dp(28));

        LinearLayout shell = new LinearLayout(this);
        shell.setOrientation(LinearLayout.VERTICAL);
        shell.setPadding(dp(1), dp(1), dp(1), dp(1));
        shell.setBackground(glass(Color.argb(190, 27, 24, 34), dp(24), Color.argb(95, 255, 255, 255)));
        shell.setElevation(dp(18));

        LinearLayout header = new LinearLayout(this);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setPadding(dp(16), dp(10), dp(12), dp(10));
        header.setBackground(glass(Color.argb(105, 255, 255, 255), dp(22), Color.argb(75, 255, 255, 255)));
        TextView brand = text("LUST MOD", 17, Color.WHITE, true);
        header.addView(brand, new LinearLayout.LayoutParams(0, dp(38), 1));
        TextView minimize = text("—", 22, Color.WHITE, true);
        minimize.setGravity(Gravity.CENTER);
        header.addView(minimize, new LinearLayout.LayoutParams(dp(36), dp(38)));
        TextView close = text("×", 25, Color.WHITE, true);
        close.setGravity(Gravity.CENTER);
        header.addView(close, new LinearLayout.LayoutParams(dp(36), dp(38)));
        close.setOnClickListener(v -> stopSelf());
        minimize.setOnClickListener(v -> {
            if (content.getVisibility() == View.VISIBLE) {
                content.setVisibility(View.GONE);
                params.height = dp(62);
            } else {
                content.setVisibility(View.VISIBLE);
                params.height = dp(470);
            }
            windowManager.updateViewLayout(panel, params);
        });
        header.setOnTouchListener(this::dragPanel);

        LinearLayout nav = new LinearLayout(this);
        nav.setPadding(dp(8), dp(8), dp(8), dp(8));
        nav.setGravity(Gravity.CENTER);
        String[] tabs = {"Beranda", "Main", "Pengaturan", "Tentang"};
        for (String tab : tabs) {
            TextView item = text(tab, 11, Color.WHITE, false);
            item.setGravity(Gravity.CENTER);
            item.setPadding(dp(7), dp(10), dp(7), dp(10));
            item.setOnClickListener(v -> showPage(tab));
            nav.addView(item, new LinearLayout.LayoutParams(0, dp(40), 1));
        }

        content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(16), dp(4), dp(16), dp(16));
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.addView(content);

        shell.addView(header);
        shell.addView(nav);
        shell.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));
        panel = shell;
        showPage("Beranda");
        windowManager.addView(panel, params);
    }

    private void showPage(String page) {
        activePage = page;
        content.removeAllViews();
        addText(page, 21, Color.WHITE, true, 0, 12);
        if ("Beranda".equals(page)) {
            addText("Selamat datang di LUST MOD", 14, Color.LTGRAY, false, 0, 16);
            addCard("WhatsApp Channel", "Ikuti informasi dan update terbaru.");
            addCard("TikTok", "@zyronex07");
            addCard("Website", "Sedang dalam pengembangan.");
        } else if ("Main".equals(page)) {
            addFeature("Uang");
            addFeature("Stamina");
            addFeature("Poin Kehidupan");
            addText("Tombol Apply saat ini hanya menampilkan status UI. Integrasi nilai game belum tersedia.", 11,
                    Color.LTGRAY, false, 0, 8);
        } else if ("Pengaturan".equals(page)) {
            addCard("Accent Color", "Pink · #F44CA0");
            addCard("UI Scale", "Pengaturan skala panel akan disambungkan pada tahap berikutnya.");
            addCard("Menu Transparency", "Panel memakai lapisan transparan.");
            addCard("Bahasa", "Bahasa Indonesia / English");
            addText("Penyimpanan preferensi belum diaktifkan.", 11, Color.LTGRAY, false, 0, 8);
        } else {
            addText("LUST MOD", 18, pink, true, 0, 8);
            addText("Developer: Lust\nVersion: 1.0.0", 13, Color.LTGRAY, false, 0, 12);
        }
    }

    private void addFeature(String name) {
        LinearLayout card = card();
        TextView label = text(name, 14, Color.WHITE, true);
        card.addView(label);
        EditText input = new EditText(this);
        input.setSingleLine(true);
        input.setHint("Masukkan angka");
        input.setHintTextColor(Color.GRAY);
        input.setTextColor(Color.WHITE);
        input.setInputType(2);
        input.setBackground(glass(Color.argb(75, 255, 255, 255), dp(10), Color.argb(65, 255, 255, 255)));
        input.setPadding(dp(12), 0, dp(12), 0);
        LinearLayout.LayoutParams inputLp = new LinearLayout.LayoutParams(-1, dp(42));
        inputLp.topMargin = dp(8);
        card.addView(input, inputLp);
        Button apply = new Button(this);
        apply.setText("APPLY");
        apply.setTextColor(Color.WHITE);
        apply.setBackground(glass(Color.argb(210, 190, 45, 119), dp(12), Color.argb(150, 255, 180, 220)));
        LinearLayout.LayoutParams buttonLp = new LinearLayout.LayoutParams(-1, dp(42));
        buttonLp.topMargin = dp(6);
        card.addView(apply, buttonLp);
        apply.setOnClickListener(v -> Toast.makeText(this,
                "UI siap. Integrasi game untuk " + name + " belum dipasang.", Toast.LENGTH_SHORT).show());
        addCardView(card);
    }

    private void addCard(String title, String description) {
        LinearLayout card = card();
        card.addView(text(title, 14, Color.WHITE, true));
        TextView body = text(description, 12, Color.LTGRAY, false);
        LinearLayout.LayoutParams bodyLp = new LinearLayout.LayoutParams(-1, -2);
        bodyLp.topMargin = dp(5);
        card.addView(body, bodyLp);
        addCardView(card);
    }

    private LinearLayout card() {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(12), dp(11), dp(12), dp(11));
        card.setBackground(glass(Color.argb(75, 255, 255, 255), dp(15), Color.argb(65, 255, 255, 255)));
        return card;
    }

    private void addCardView(View view) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.bottomMargin = dp(10);
        content.addView(view, lp);
    }

    private void addText(String value, int size, int color, boolean bold, int top, int bottom) {
        TextView t = text(value, size, color, bold);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(top);
        lp.bottomMargin = dp(bottom);
        content.addView(t, lp);
    }

    private TextView text(String value, int size, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(value);
        t.setTextSize(size);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        return t;
    }

    private GradientDrawable glass(int color, int radius, int stroke) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(radius);
        d.setStroke(dp(1), stroke);
        return d;
    }

    private boolean dragPanel(View view, MotionEvent event) {
        switch (event.getAction()) {
            case MotionEvent.ACTION_DOWN:
                savedX = params.x;
                savedY = params.y;
                touchX = event.getRawX();
                touchY = event.getRawY();
                return true;
            case MotionEvent.ACTION_MOVE:
                params.x = savedX + (int) (event.getRawX() - touchX);
                params.y = savedY + (int) (event.getRawY() - touchY);
                windowManager.updateViewLayout(panel, params);
                return true;
        }
        return false;
    }

    private int dp(float value) {
        return (int) (value * getResources().getDisplayMetrics().density + 0.5f);
    }

    @Override public void onDestroy() {
        if (panel != null && panel.getParent() != null) windowManager.removeView(panel);
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent intent) { return null; }
}

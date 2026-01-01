package com.sunlo.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.media.app.NotificationCompat.MediaStyle;
import android.app.Service;
import android.os.IBinder;
import androidx.annotation.Nullable;
import android.support.v4.media.session.MediaSessionCompat;
import android.support.v4.media.session.PlaybackStateCompat;

public class PlaybackService extends Service {
    public static final String CHANNEL_ID = "sunlo_media_channel";
    public static final int NOTIF_ID = 1001;

    public static final String ACTION_PLAY = "com.sunlo.action.PLAY";
    public static final String ACTION_PAUSE = "com.sunlo.action.PAUSE";
    public static final String ACTION_NEXT = "com.sunlo.action.NEXT";
    public static final String ACTION_PREV = "com.sunlo.action.PREV";
    public static final String ACTION_STOP = "com.sunlo.action.STOP";

    private MediaSessionCompat mediaSession;
    private boolean isPlaying = false;
    private String title = "Sunlo";
    private String artist = "";

    @Override
    public void onCreate() {
        super.onCreate();
        createChannel();
        mediaSession = new MediaSessionCompat(this, "SunloSession");
        mediaSession.setActive(true);
        updatePlaybackState(PlaybackStateCompat.STATE_PAUSED, 0, 0);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null) {
            String action = intent.getAction();
            if (ACTION_PLAY.equals(action)) {
                isPlaying = true;
                sendControlToActivity(ACTION_PLAY);
                updatePlaybackState(PlaybackStateCompat.STATE_PLAYING, 0, 1f);
                startForeground(NOTIF_ID, buildNotification());
            } else if (ACTION_PAUSE.equals(action)) {
                isPlaying = false;
                sendControlToActivity(ACTION_PAUSE);
                updatePlaybackState(PlaybackStateCompat.STATE_PAUSED, 0, 1f);
                startForeground(NOTIF_ID, buildNotification());
            } else if (ACTION_NEXT.equals(action)) {
                sendControlToActivity(ACTION_NEXT);
            } else if (ACTION_PREV.equals(action)) {
                sendControlToActivity(ACTION_PREV);
            } else if (ACTION_STOP.equals(action)) {
                stopForeground(true);
                stopSelf();
            } else {
                title = intent.getStringExtra("title") != null ? intent.getStringExtra("title") : title;
                artist = intent.getStringExtra("artist") != null ? intent.getStringExtra("artist") : artist;
                isPlaying = intent.getBooleanExtra("isPlaying", isPlaying);
                startForeground(NOTIF_ID, buildNotification());
            }
        }
        return START_STICKY;
    }

    private void sendControlToActivity(String action) {
        Intent i = new Intent(action);
        i.setPackage(getPackageName());
        sendBroadcast(i);
    }

    private Notification buildNotification() {
        Intent playIntent = new Intent(this, PlaybackService.class).setAction(isPlaying ? ACTION_PAUSE : ACTION_PLAY);
        PendingIntent playPending = PendingIntent.getService(this, 0, playIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent nextIntent = new Intent(this, PlaybackService.class).setAction(ACTION_NEXT);
        PendingIntent nextPending = PendingIntent.getService(this, 1, nextIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent prevIntent = new Intent(this, PlaybackService.class).setAction(ACTION_PREV);
        PendingIntent prevPending = PendingIntent.getService(this, 2, prevIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent stopIntent = new Intent(this, PlaybackService.class).setAction(ACTION_STOP);
        PendingIntent stopPending = PendingIntent.getService(this, 3, stopIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Intent openIntent = new Intent(this, MainActivity.class);
        PendingIntent openPending = PendingIntent.getActivity(this, 10, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_sunlo_logo)
                .setContentTitle(title)
                .setContentText(artist)
                .setContentIntent(openPending)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .addAction(R.drawable.ic_sunlo_logo, "Prev", prevPending)
                .addAction(R.drawable.ic_sunlo_logo, isPlaying ? "Pause" : "Play", playPending)
                .addAction(R.drawable.ic_sunlo_logo, "Next", nextPending)
                .addAction(R.drawable.ic_sunlo_logo, "Stop", stopPending)
                .setStyle(new MediaStyle().setMediaSession(mediaSession.getSessionToken()))
                .setOngoing(isPlaying);
        return builder.build();
    }

    private void updatePlaybackState(int state, long position, float speed) {
        PlaybackStateCompat playbackState = new PlaybackStateCompat.Builder()
                .setState(state, position, speed)
                .setActions(PlaybackStateCompat.ACTION_PLAY | PlaybackStateCompat.ACTION_PAUSE |
                        PlaybackStateCompat.ACTION_SKIP_TO_NEXT | PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS |
                        PlaybackStateCompat.ACTION_STOP | PlaybackStateCompat.ACTION_SEEK_TO)
                .build();
        mediaSession.setPlaybackState(playbackState);
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "Sunlo Playback", NotificationManager.IMPORTANCE_LOW);
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            nm.createNotificationChannel(channel);
        }
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) { return null; }
}

'use client';

export type ClientTelemetryPayload =
  | { event: 'web_page_view'; route: string; locale: 'fr' | 'en' }
  | { event: 'installer_download'; os: 'windows' | 'macos' | 'linux' | 'other'; extension: string }
  | {
      event: 'launch_funnel';
      sessionSlug: string;
      step: 'visit' | 'open_launcher' | 'download_click';
    };

export function sendTelemetry(payload: ClientTelemetryPayload): void {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon('/api/telemetry', blob)) {
        return;
      }
    }
    void fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Telemetry must never disrupt navigation or user actions.
  }
}

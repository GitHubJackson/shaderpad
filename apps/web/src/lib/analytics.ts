/**
 * 轻量隐私安全埋点封装（仅透传至 GA4 gtag）
 *
 * 隐私约束（AGENTS.md）：
 * - 严禁记录用户源码或含源码的完整分享 URL
 * - 仅允许上报受控枚举参数（如 example_id、geometry、stage、method）
 */

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>,
): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  try {
    window.gtag("event", eventName, params);
  } catch {
    // 忽略被广告拦截器或隐私模式阻断时的异常
  }
}

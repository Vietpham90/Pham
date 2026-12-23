import SwiftUI
import WebKit

/// Hiển thị sổ tay (Web/index.html đóng gói sẵn trong ứng dụng) — chạy hoàn toàn offline.
struct ContentView: View {
    var body: some View {
        HandbookWebView()
            .ignoresSafeArea()
            .background(Color(red: 0.706, green: 0.137, blue: 0.094)) // #b42318
    }
}

struct HandbookWebView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default() // giữ mục đã lưu và checklist giữa các lần mở
        config.dataDetectorTypes = []
        // Nút "In / Lưu PDF" và "Tải phiếu (HTML)" của trang gọi sang đây (WKWebView không tự in, không tải Blob)
        config.userContentController.add(context.coordinator, name: "pccc")

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = context.coordinator
        context.coordinator.webView = webView
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.scrollView.backgroundColor = .clear
        // Để CSS tự xử lý vùng an toàn bằng env(safe-area-inset-*)
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsBackForwardNavigationGestures = true

        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Web") {
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
        weak var webView: WKWebView?

        /// Tin nhắn từ trang: {kind: "print", title} hoặc {kind: "share", filename, html}
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.name == "pccc",
                  let body = message.body as? [String: Any],
                  let kind = body["kind"] as? String,
                  let webView = webView else { return }
            switch kind {
            case "print":
                printReport(webView, title: body["title"] as? String ?? "Phiếu tra cứu PCCC")
            case "share":
                if let html = body["html"] as? String {
                    shareFile(html: html, filename: body["filename"] as? String ?? "phieu-pccc.html", from: webView)
                }
            default:
                break
            }
        }

        /// In phiếu: trang đã dựng phiếu và ẩn giao diện bằng CSS @media print; hộp thoại in của iOS có cả "Lưu vào Tệp" dạng PDF.
        private func printReport(_ webView: WKWebView, title: String) {
            let info = UIPrintInfo(dictionary: nil)
            info.outputType = .general
            info.jobName = title
            let pc = UIPrintInteractionController.shared
            pc.printInfo = info
            pc.printFormatter = webView.viewPrintFormatter()
            let done: UIPrintInteractionController.CompletionHandler = { _, _, _ in
                webView.evaluateJavaScript("window.ctPrintDone && window.ctPrintDone()", completionHandler: nil)
            }
            if UIDevice.current.userInterfaceIdiom == .pad {
                let r = CGRect(x: webView.bounds.midX, y: webView.bounds.midY, width: 1, height: 1)
                pc.present(from: r, in: webView, animated: true, completionHandler: done)
            } else {
                pc.present(animated: true, completionHandler: done)
            }
        }

        /// Tải phiếu: ghi tệp HTML tạm rồi mở bảng chia sẻ (Lưu vào Tệp, AirDrop, Mail, Zalo…).
        private func shareFile(html: String, filename: String, from webView: WKWebView) {
            let safe = filename.replacingOccurrences(of: "/", with: "-")
            let url = FileManager.default.temporaryDirectory.appendingPathComponent(safe.isEmpty ? "phieu-pccc.html" : safe)
            do { try html.write(to: url, atomically: true, encoding: .utf8) } catch { return }
            let vc = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            if let pop = vc.popoverPresentationController {
                pop.sourceView = webView
                pop.sourceRect = CGRect(x: webView.bounds.midX, y: webView.bounds.midY, width: 1, height: 1)
            }
            var top = webView.window?.rootViewController
            while let next = top?.presentedViewController { top = next }
            top?.present(vc, animated: true)
        }

        /// Liên kết ra ngoài (http/https) mở bằng Safari, liên kết nội bộ ở lại trong ứng dụng.
        func webView(_ webView: WKWebView,
                     decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if let url = navigationAction.request.url,
               let scheme = url.scheme?.lowercased(),
               scheme == "http" || scheme == "https",
               navigationAction.navigationType == .linkActivated {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }
    }
}

#Preview {
    ContentView()
}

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
        // Cầu nối với trang: lưu tệp (bảng chia sẻ) và in / lưu PDF — WKWebView không tự làm hai việc này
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

        /// Tin nhắn từ trang: {type: "save", name, b64} hoặc {type: "print", name}
        func userContentController(_ userContentController: WKUserContentController,
                                   didReceive message: WKScriptMessage) {
            guard let body = message.body as? [String: Any],
                  let type = body["type"] as? String else { return }
            if type == "save",
               let name = body["name"] as? String,
               let b64 = body["b64"] as? String,
               let data = Data(base64Encoded: b64) {
                let safeName = name.replacingOccurrences(of: "/", with: "-")
                let url = FileManager.default.temporaryDirectory.appendingPathComponent(safeName)
                do { try data.write(to: url, options: .atomic) } catch { return }
                let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
                present(sheet)
            } else if type == "print", let webView = webView {
                let info = UIPrintInfo(dictionary: nil)
                info.jobName = (body["name"] as? String) ?? "Sổ tay PCCC"
                info.outputType = .general
                let printer = UIPrintInteractionController.shared
                printer.printInfo = info
                printer.printFormatter = webView.viewPrintFormatter()
                printer.present(animated: true, completionHandler: nil)
            }
        }

        /// Mở bảng chia sẻ từ màn hình trên cùng; trên iPad neo vào giữa khung web
        private func present(_ controller: UIViewController) {
            let scene = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first
            guard var top = scene?.keyWindow?.rootViewController else { return }
            while let next = top.presentedViewController { top = next }
            if let pop = controller.popoverPresentationController, let view = webView {
                pop.sourceView = view
                pop.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
                pop.permittedArrowDirections = []
            }
            top.present(controller, animated: true)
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

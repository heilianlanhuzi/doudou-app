import SwiftUI
import AlarmKit

struct DoudouMetadata: AlarmMetadata {}

struct AlarmView: View {
    @AppStorage("alarmHour") private var hour = 7
    @AppStorage("alarmMinute") private var minute = 0
    @AppStorage("alarmID") private var savedID = ""
    @State private var status = "尚未核实系统闹钟状态"
    @State private var busy = false
    @State private var time = Date()
    private let manager = AlarmManager.shared

    var body: some View {
        Form {
            DatePicker("起床时间", selection: $time, displayedComponents: .hourAndMinute)
            Button("设置一次系统闹钟") { Task { await schedule() } }.disabled(busy)
            Button("取消豆豆闹钟", role: .destructive) { cancel() }.disabled(busy || savedID.isEmpty)
            Text(status)
            Text("首次设置需要系统授权。当前仅支持一次性闹钟，锁屏响铃尚待真机验证。")
                .font(.footnote)
        }
        .onAppear {
            time = Calendar.current.date(bySettingHour: hour, minute: minute, second: 0, of: Date()) ?? Date()
            refresh()
        }
        .task {
            for await _ in manager.alarmUpdates { refresh() }
        }
    }

    private func refresh() {
        do {
            let alarms = try manager.alarms
            let exists = alarms.contains { $0.id.uuidString == savedID }
            status = exists ? "系统中存在已登记的豆豆闹钟" : "没有已登记的豆豆闹钟"
            if !exists { savedID = "" }
        } catch { status = "无法读取系统闹钟：\(error.localizedDescription)" }
    }

    private func cancel() {
        guard let id = UUID(uuidString: savedID) else { return }
        do {
            try manager.cancel(id: id)
            savedID = ""
            refresh()
        } catch { status = "取消失败：\(error.localizedDescription)" }
    }

    private func schedule() async {
        busy = true
        defer { busy = false }
        do {
            guard try await manager.requestAuthorization() == .authorized else {
                status = "未获得系统闹钟授权，未设置新闹钟。"
                return
            }
            let parts = Calendar.current.dateComponents([.hour, .minute], from: time)
            guard let h = parts.hour, let m = parts.minute,
                  let date = Calendar.current.nextDate(after: Date(), matching: parts, matchingPolicy: .nextTime) else { return }
            if let old = UUID(uuidString: savedID) {
                try manager.cancel(id: old)
                savedID = ""
            }
            let alert = AlarmPresentation.Alert(title: "豆豆叫你起床啦", stopButton: AlarmButton(text: "关闭", textColor: .white, systemImageName: "stop.fill"))
            let attributes = AlarmAttributes(presentation: AlarmPresentation(alert: alert), metadata: DoudouMetadata(), tintColor: .brown)
            let config = AlarmManager.AlarmConfiguration<DoudouMetadata>(schedule: .fixed(date), attributes: attributes)
            let id = UUID()
            _ = try await manager.schedule(id: id, configuration: config)
            savedID = id.uuidString
            hour = h
            minute = m
            refresh()
        } catch { status = "设置失败：\(error.localizedDescription)" }
    }
}

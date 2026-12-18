# 豆豆原生 iOS 工程
SwiftUI + AlarmKit，最低 iOS 26。网页保留作为参考。
在 macOS / Xcode 26 环境安装 XcodeGen，进入 ios 运行 xcodegen generate，然后打开 Doudou.xcodeproj。
CI 编译模拟器版本，不需要签名；不是可安装到 iPhone 的发行包。
当前原稿直接作为 bundle 资源，不修改原图。角色和家具暂为原稿展示。
一次性闹钟采用系统 AlarmKit；尚未实机验证。修改闹钟会先取消旧闹钟，新建失败时旧闹钟不会恢复。
真机需选择签名团队和唯一 bundle ID。TestFlight 需要 Apple Developer Program。
官方文档：https://developer.apple.com/documentation/alarmkit/scheduling-an-alarm-with-alarmkit

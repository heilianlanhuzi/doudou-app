import SwiftUI
import UIKit
import AlarmKit

@main
struct DoudouApp: App {
    var body: some Scene {
        WindowGroup { HomeView() }
    }
}

struct HomeView: View {
    @State private var message = "豆豆正在等你。"
    var body: some View {
        TabView {
            ScrollView {
                VStack(spacing: 16) {
                    Text("豆豆的家").font(.largeTitle.bold())
                    OriginalArt(name: "豆豆的温馨卧室日常")
                        .onTapGesture { message = "豆豆收到你的摸摸啦！" }
                    Text(message)
                    Button("摸摸豆豆") { message = "豆豆收到你的摸摸啦！" }
                        .buttonStyle(.borderedProminent)
                }.padding()
            }.tabItem { Label("我的家", systemImage: "house") }
            AlarmView().tabItem { Label("闹钟", systemImage: "alarm") }
            ScrollView {
                OriginalArt(name: "豆豆的家·场景元素拆分").padding()
                Text("原稿展示，暂不支持家具移动。")
            }.tabItem { Label("布置", systemImage: "chair") }
            ScrollView {
                OriginalArt(name: "豆豆狗狗角色设定集").padding()
            }.tabItem { Label("豆豆", systemImage: "pawprint") }
        }.tint(.brown)
    }
}

struct OriginalArt: View {
    let name: String
    var body: some View {
        if let url = Bundle.main.url(forResource: name, withExtension: "png"),
           let image = UIImage(contentsOfFile: url.path) {
            Image(uiImage: image).resizable().scaledToFit()
                .accessibilityLabel(name)
        } else {
            Text("原稿加载失败").foregroundStyle(.red)
        }
    }
}


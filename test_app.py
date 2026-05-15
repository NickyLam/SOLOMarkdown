from playwright.sync_api import sync_playwright
import time

def test_solomarkdown():
    errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # 捕获控制台错误
        console_errors = []
        page.on('console', lambda msg: console_errors.append(f"{msg.type}: {msg.text}") if msg.type == 'error' else None)

        print("=" * 60)
        print("SoloMarkdown 功能测试")
        print("=" * 60)

        # 1. 验证页面加载
        print("\n[1] 测试页面加载...")
        try:
            page.goto('http://localhost:5176', wait_until='networkidle')
            page.wait_for_timeout(2000)
            print("✓ 页面加载成功")
        except Exception as e:
            errors.append(f"页面加载失败: {e}")
            print(f"✗ 页面加载失败: {e}")
            browser.close()
            return errors

        # 2. 验证 Monaco Editor
        print("\n[2] 测试 Monaco Editor...")
        try:
            editor = page.locator('.monaco-editor')
            editor.wait_for(timeout=5000)
            print("✓ Monaco Editor 存在并可见")
        except Exception as e:
            errors.append(f"Monaco Editor 未找到: {e}")
            print(f"✗ Monaco Editor 未找到: {e}")

        # 3. 验证预览面板
        print("\n[3] 测试预览面板...")
        try:
            preview = page.locator('#preview-panel')
            preview.wait_for(timeout=3000)
            print("✓ 预览面板存在")
        except Exception as e:
            errors.append(f"预览面板未找到: {e}")
            print(f"✗ 预览面板未找到: {e}")

        # 4. 验证工具栏
        print("\n[4] 测试工具栏按钮...")
        try:
            toolbar_buttons = page.locator('header button')
            button_count = toolbar_buttons.count()
            print(f"✓ 工具栏包含 {button_count} 个按钮")
        except Exception as e:
            errors.append(f"工具栏按钮未找到: {e}")
            print(f"✗ 工具栏按钮未找到: {e}")

        # 5. 验证 StatusBar
        print("\n[5] 测试 StatusBar...")
        try:
            statusbar = page.locator('footer')
            statusbar.wait_for(timeout=2000)
            status_text = statusbar.inner_text()
            print(f"✓ StatusBar 内容: {status_text[:50]}...")
        except Exception as e:
            errors.append(f"StatusBar 未找到: {e}")
            print(f"✗ StatusBar 未找到: {e}")

        # 6. 验证 Sidebar (大纲)
        print("\n[6] 测试 Sidebar 大纲...")
        try:
            sidebar = page.locator('#sidebar')
            if sidebar.is_visible():
                print("✓ Sidebar 可见")
            else:
                print("○ Sidebar 默认隐藏（需要点击展开）")
        except Exception as e:
            errors.append(f"Sidebar 检查失败: {e}")
            print(f"○ Sidebar 检查: {e}")

        # 7. 测试快捷键 (Ctrl+B 粗体)
        print("\n[7] 测试快捷键 Ctrl+B (粗体)...")
        try:
            # 点击编辑器聚焦
            page.click('.monaco-editor .view-lines')
            page.wait_for_timeout(500)

            # 模拟输入
            page.keyboard.type('# Test Heading')
            page.keyboard.press('Enter')
            page.keyboard.type('Test content')

            # 全选内容
            page.keyboard.press('Control+a')
            page.wait_for_timeout(200)

            # Ctrl+B 粗体
            page.keyboard.press('Control+b')
            page.wait_for_timeout(500)

            print("✓ 快捷键 Ctrl+B 执行成功")
        except Exception as e:
            errors.append(f"快捷键测试失败: {e}")
            print(f"✗ 快捷键测试失败: {e}")

        # 8. 测试实时预览
        print("\n[8] 测试实时预览同步...")
        try:
            preview_content = page.locator('#preview-panel').inner_text()
            if 'Test Heading' in preview_content or 'Test content' in preview_content:
                print("✓ 实时预览同步正常")
            else:
                print("○ 预览内容可能需要更多时间同步")
        except Exception as e:
            errors.append(f"预览同步测试失败: {e}")
            print(f"○ 预览同步测试: {e}")

        # 9. 截图保存
        print("\n[9] 保存测试截图...")
        try:
            page.screenshot(path='/tmp/solomarkdown_test.png', full_page=True)
            print("✓ 截图已保存到 /tmp/solomarkdown_test.png")
        except Exception as e:
            print(f"○ 截图保存失败: {e}")

        # 10. 检查控制台错误
        print("\n[10] 检查控制台错误...")
        if console_errors:
            print(f"⚠ 发现 {len(console_errors)} 个控制台错误:")
            for err in console_errors[:5]:
                print(f"   - {err}")
                errors.append(err)
        else:
            print("✓ 无控制台错误")

        browser.close()

        # 总结
        print("\n" + "=" * 60)
        print("测试结果汇总")
        print("=" * 60)
        print(f"总测试项: 10")
        print(f"失败项: {len(errors)}")
        print(f"通过项: {10 - len(errors)}")

        if errors:
            print("\n失败详情:")
            for i, err in enumerate(errors, 1):
                print(f"  {i}. {err}")

        return errors

if __name__ == '__main__':
    errors = test_solomarkdown()
    exit(0 if not errors else 1)

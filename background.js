// GitHub Stars Tagger 背景脚本
// 用于管理数据存储和同步

// 监听扩展安装事件
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // 初始化存储数据
    chrome.storage.sync.set({ githubStarsTags: {} }, () => {
      console.log('GitHub Stars Tagger 已安装，数据存储已初始化');
    });
  }
});

// 监听标签页更新事件，用于在页面加载完成后执行操作
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // 检查页面是否已加载完成且URL匹配GitHub stars页面
  if (changeInfo.status === 'complete' && tab.url && tab.url.match(/https:\/\/github\.com\/.*\/stars/)) {
    // 可以在这里添加需要在页面加载完成后执行的操作
    console.log('GitHub stars页面已加载完成');
  }
});

// 监听消息事件，用于处理来自内容脚本的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'getTags':
      // 获取所有标签数据
      chrome.storage.sync.get(['githubStarsTags'], (result) => {
        sendResponse({ tags: result.githubStarsTags || {} });
      });
      return true; // 保持消息通道开放，以便异步发送响应
      
    case 'saveTags':
      // 保存标签数据
      chrome.storage.sync.set({ githubStarsTags: message.tags }, () => {
        sendResponse({ success: true });
      });
      return true;
      
    case 'clearTags':
      // 清空标签数据
      chrome.storage.sync.set({ githubStarsTags: {} }, () => {
        sendResponse({ success: true });
      });
      return true;
      
    default:
      sendResponse({ success: false, error: '未知操作' });
      return true;
  }
});

// 监听存储变化事件，用于在不同设备间同步数据
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes.githubStarsTags) {
    console.log('标签数据已同步:', changes.githubStarsTags.newValue);
  }
});
// GitHub Stars Tagger 内容脚本
// 用于在GitHub stars页面为仓库添加标签功能

// 添加调试日志
console.log('GitHub Stars Tagger 内容脚本已加载');

// 等待DOM加载完成后执行
window.addEventListener('load', function() {
  console.log('页面加载完成，检查是否为GitHub stars页面');
  console.log('当前URL:', window.location.href);
  console.log('当前路径:', window.location.pathname);
  console.log('当前查询参数:', window.location.search);
  
  // 检查当前页面是否为GitHub stars页面，支持两种格式：
  // 1. /username/stars
  // 2. /username?tab=stars
  var isStarsPath = window.location.pathname.match(/\/[^\/]+\/stars/);
  var isStarsTab = window.location.search.includes('tab=stars');
  
  if (isStarsPath || isStarsTab) {
    console.log('是GitHub stars页面，初始化标签功能');
    initTagger();
  } else {
    console.log('不是GitHub stars页面，跳过初始化');
  }
});

// 初始化标签功能
function initTagger() {
  console.log('开始初始化标签功能');
  
  // 添加更多调试日志，检查页面结构
  console.log('页面所有元素ID:', Array.from(document.querySelectorAll('[id]')).map(el => el.id));
  
  // 检查是否有turbo-frame
  var turboFrame = document.getElementById('user-starred-repos');
  console.log('turboFrame元素:', turboFrame);
  
  // 无论是否有turbo-frame，都直接设置全局的MutationObserver
  console.log('设置全局MutationObserver，观察body变化');
  
  // 设置全局MutationObserver，监听整个页面的变化
  var globalObserver = new MutationObserver(function(mutations) {
    console.log('全局DOM变化:', mutations.length);
    
    // 尝试查找仓库列表容器，支持多种结构
    var repoListContainer = findRepoListContainer();
    if (repoListContainer) {
      console.log('找到仓库列表容器，停止观察');
      globalObserver.disconnect();
      processStarsPage();
    } else {
      // 尝试直接查找仓库项
      var repoItems = document.querySelectorAll('.col-12.d-block.width-full.py-4.border-bottom.color-border-muted, .Box-row, .d-inline-block');
      console.log('直接查找仓库项数量:', repoItems.length);
      if (repoItems.length > 0) {
        console.log('找到仓库项，停止观察');
        globalObserver.disconnect();
        processStarsPage();
      }
    }
  });
  
  // 观察整个body，确保能捕获到所有变化
  globalObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  // 立即检查一次，防止页面已经加载完成
  console.log('立即检查页面结构');
  var repoListContainer = findRepoListContainer();
  if (repoListContainer) {
    console.log('立即找到仓库列表容器，停止观察');
    globalObserver.disconnect();
    processStarsPage();
  } else {
    // 尝试直接查找仓库项
    var repoItems = document.querySelectorAll('.col-12.d-block.width-full.py-4.border-bottom.color-border-muted, .Box-row, .d-inline-block');
    console.log('立即直接查找仓库项数量:', repoItems.length);
    if (repoItems.length > 0) {
      console.log('立即找到仓库项，停止观察');
      globalObserver.disconnect();
      processStarsPage();
    }
  }
}

// 处理stars页面
function processStarsPage() {
  console.log('开始处理stars页面');
  
  // 查找仓库列表容器，适配新的UI结构
  var repoListContainer = findRepoListContainer();
  if (!repoListContainer) {
    console.log('未找到仓库列表容器，等待一段时间后重试');
    setTimeout(processStarsPage, 1000);
    return;
  }
  
  console.log('找到仓库列表容器:', repoListContainer);
  
  // 为每个仓库项添加标签输入框
  console.log('开始添加标签输入框');
  addTagInputs();
  
  // 监听页面变化，处理动态加载的内容
  var observer = new MutationObserver(function() {
    console.log('页面内容变化，重新检查仓库项');
    // 延迟一下，确保新内容已经完全加载
    setTimeout(function() {
      addTagInputs();
    }, 500);
  });
  
  // 监听整个application-main元素，确保分页后也能检测到变化
  var mainElement = document.querySelector('.application-main');
  observer.observe(mainElement || repoListContainer, {
    childList: true,
    subtree: true
  });
  
  // 创建侧边栏
  console.log('开始创建侧边栏');
  createSidebar();
  
  // 加载已保存的标签
  console.log('开始加载已保存的标签');
  loadTags();
  
  // 监听分页事件，确保点击下一页后也能重新添加标签输入框
  listenForPagination();
}

// 监听分页事件
function listenForPagination() {
  console.log('开始监听分页事件');
  
  // 监听整个document的点击事件，处理分页按钮点击
  document.addEventListener('click', function(e) {
    // 检查点击的是否是分页按钮
    var paginationButton = e.target.closest('.paginate-container a, .BtnGroup a, [rel="next"], [rel="prev"]');
    if (paginationButton) {
      console.log('检测到分页按钮点击');
      // 延迟一下，确保新内容已经完全加载
      setTimeout(function() {
        console.log('分页加载完成，重新添加标签输入框');
        addTagInputs();
      }, 1000);
    }
  });
  
  // 监听pushState和replaceState事件，处理AJAX分页
  var originalPushState = history.pushState;
  var originalReplaceState = history.replaceState;
  
  history.pushState = function() {
    originalPushState.apply(history, arguments);
    console.log('检测到pushState事件（AJAX分页）');
    setTimeout(function() {
      console.log('AJAX分页加载完成，重新添加标签输入框');
      addTagInputs();
    }, 1000);
  };
  
  history.replaceState = function() {
    originalReplaceState.apply(history, arguments);
    console.log('检测到replaceState事件（AJAX分页）');
    setTimeout(function() {
      console.log('AJAX分页加载完成，重新添加标签输入框');
      addTagInputs();
    }, 1000);
  };
  
  // 监听popstate事件，处理浏览器前进后退
  window.addEventListener('popstate', function() {
    console.log('检测到popstate事件（浏览器前进后退）');
    setTimeout(function() {
      console.log('页面状态变化，重新添加标签输入框');
      addTagInputs();
    }, 1000);
  });
}

// 查找仓库列表容器
function findRepoListContainer() {
  // 尝试多种可能的选择器，适配不同的UI结构
  var selectors = [
    '#user-starred-repos .Box',
    '.application-main .Box',
    '.repo-list',
    '.js-repo-list',
    '[data-testid="repo-list"]'
  ];
  
  for (var i = 0; i < selectors.length; i++) {
    var container = document.querySelector(selectors[i]);
    if (container) {
      console.log('使用选择器找到仓库列表容器:', selectors[i]);
      return container;
    }
  }
  
  // 尝试查找turbo-frame内的容器
  var turboFrame = document.getElementById('user-starred-repos');
  if (turboFrame) {
    var frameContainer = turboFrame.querySelector('.Box');
    if (frameContainer) {
      console.log('在turbo-frame内找到仓库列表容器');
      return frameContainer;
    }
  }
  
  console.log('未找到仓库列表容器');
  return null;
}

// 为每个仓库项添加标签输入框
function addTagInputs() {
  console.log('开始查找仓库项');
  
  // 针对GitHub新的UI结构，查找真正的仓库项
  // 只选择包含完整仓库信息的项，不包括子元素
  var turboFrame = document.getElementById('user-starred-repos');
  var searchContext = turboFrame || document;
  
  // 查找真正的仓库项，应该是包含仓库链接和描述的完整项
  // 新UI中真正的仓库项是带有.py-4.border-bottom类的元素
  // 旧UI中是.Box-row类的元素
  var allRepoItems = [];
  
  // 查找新UI的仓库项
  var newRepoItems = searchContext.querySelectorAll('.col-12.d-block.width-full.py-4.border-bottom.color-border-muted, .col-12.d-block.width-full.py-4.border-bottom');
  if (newRepoItems.length > 0) {
    console.log('找到新UI仓库项数量:', newRepoItems.length);
    allRepoItems = Array.from(newRepoItems);
  } else {
    // 查找旧UI的仓库项
    var oldRepoItems = searchContext.querySelectorAll('.Box-row, .repo-list-item, .js-repo-list-item');
    console.log('找到旧UI仓库项数量:', oldRepoItems.length);
    allRepoItems = Array.from(oldRepoItems);
  }
  
  console.log('最终仓库项数量:', allRepoItems.length);
  
  if (allRepoItems.length === 0) {
    console.log('未找到有效的仓库项');
    return;
  }
  
  allRepoItems.forEach(function(item, index) {
    console.log('处理仓库项:', index);
    
    // 跳过.py-1元素，它是描述区域，不是仓库项
    if (item.classList.contains('py-1')) {
      console.log('跳过.py-1元素，它是描述区域，不是仓库项');
      return;
    }
    
    // 获取仓库链接和名称，支持用户提供的d-inline-block结构
    var repoLink = item.querySelector('h3 a, .d-inline-block h3 a, .repo-list-name a, .wb-break-all a');
    if (!repoLink) {
      console.log('未找到仓库链接，跳过该项');
      return;
    }
    
    // 获取完整的仓库URL
    var repoUrl = repoLink.href.startsWith('/') ? 'https://github.com' + repoLink.href : repoLink.href;
    var repoName = repoLink.textContent.trim();
    console.log('仓库信息:', repoName, repoUrl);
    
    // 检查是否已经添加过标签容器
    if (item.querySelector('.github-stars-tagger')) {
      console.log('已添加过标签容器，跳过该项');
      return;
    }
    
    // 创建标签容器
    var tagContainer = document.createElement('div');
    tagContainer.className = 'github-stars-tagger';
    
    // 创建标签输入框
    var tagInput = document.createElement('input');
    tagInput.type = 'text';
    tagInput.placeholder = '添加标签，用逗号分隔';
    tagInput.className = 'tag-input';
    tagInput.dataset.repoUrl = repoUrl;
    
    // 创建标签显示区域
    var tagsDisplay = document.createElement('div');
    tagsDisplay.className = 'tags-display';
    
    // 创建保存按钮
    var saveBtn = document.createElement('button');
    saveBtn.textContent = '保存';
    saveBtn.className = 'save-btn';
    
    // 添加保存按钮点击事件
    saveBtn.addEventListener('click', function() {
      saveTags(repoUrl, tagInput.value);
    });
    
    // 添加输入框回车事件
    tagInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        saveTags(repoUrl, tagInput.value);
      }
    });
    
    // 将元素添加到容器
    tagContainer.appendChild(tagInput);
    tagContainer.appendChild(saveBtn);
    tagContainer.appendChild(tagsDisplay);
    
    // 直接添加到仓库项末尾，避免在.py-1等子元素中插入
    console.log('直接添加到仓库项末尾');
    item.appendChild(tagContainer);
  });
}

// 查找标签容器的插入位置 - 暂时不再使用此函数，直接添加到仓库项末尾
function findInsertPosition(item) {
  return null;
}

// 保存标签
function saveTags(repoUrl, tagString) {
  // 解析标签，去除空格和空标签
  var tags = tagString.split(',').map(function(tag) {
    return tag.trim();
  }).filter(function(tag) {
    return tag;
  });
  
  // 从本地存储获取现有标签数据
  chrome.storage.sync.get(['githubStarsTags'], function(result) {
    var tagsData = result.githubStarsTags || {};
    
    // 更新标签数据
    tagsData[repoUrl] = tags;
    
    // 保存到本地存储
    chrome.storage.sync.set({ githubStarsTags: tagsData }, function() {
      // 更新UI显示
      updateTagsDisplay(repoUrl, tags);
      // 更新侧边栏
      updateSidebar();
    });
  });
}

// 更新标签显示
function updateTagsDisplay(repoUrl, tags) {
  // 查找标签输入框
  var tagInput = document.querySelector('.tag-input[data-repo-url="' + repoUrl + '"]');
  if (!tagInput) {
    console.log('未找到标签输入框，跳过更新标签显示:', repoUrl);
    return;
  }
  
  var tagContainer = tagInput.parentNode;
  var tagsDisplay = tagContainer.querySelector('.tags-display');
  
  if (!tagsDisplay) {
    console.log('未找到标签显示区域，跳过更新标签显示:', repoUrl);
    return;
  }
  
  // 清空现有标签
  tagsDisplay.innerHTML = '';
  
  // 添加新标签
  tags.forEach(function(tag) {
    var tagElement = document.createElement('span');
    tagElement.className = 'tag';
    tagElement.textContent = tag;
    tagsDisplay.appendChild(tagElement);
  });
  
  // 清空输入框
  tagInput.value = '';
}

// 加载已保存的标签
function loadTags() {
  chrome.storage.sync.get(['githubStarsTags'], function(result) {
    var tagsData = result.githubStarsTags || {};
    
    // 为每个仓库更新标签显示
    Object.keys(tagsData).forEach(function(repoUrl) {
      updateTagsDisplay(repoUrl, tagsData[repoUrl]);
    });
    
    // 更新侧边栏，显示所有已存在的标签
    updateSidebar();
  });
}

// 创建侧边栏
function createSidebar() {
  // 检查是否已存在侧边栏
  if (document.getElementById('github-stars-sidebar')) {
    return;
  }
  
  // 创建侧边栏容器
  var sidebar = document.createElement('div');
  sidebar.id = 'github-stars-sidebar';
  sidebar.className = 'github-stars-sidebar';
  
  // 创建侧边栏头部，包含标题和收起/展开按钮
  var sidebarHeader = document.createElement('div');
  sidebarHeader.className = 'sidebar-header';
  
  // 创建侧边栏标题
  var sidebarTitle = document.createElement('h3');
  sidebarTitle.textContent = '所有标签';
  sidebarHeader.appendChild(sidebarTitle);
  
  // 创建收起/展开按钮
  var toggleBtn = document.createElement('button');
  toggleBtn.id = 'sidebar-toggle';
  toggleBtn.className = 'sidebar-toggle';
  toggleBtn.textContent = '▼'; // 默认展开状态
  sidebarHeader.appendChild(toggleBtn);
  
  // 将侧边栏头部添加到侧边栏
  sidebar.appendChild(sidebarHeader);
  
  // 创建标签列表
  var tagList = document.createElement('div');
  tagList.id = 'tag-list';
  sidebar.appendChild(tagList);
  
  // 将侧边栏添加到页面
  var mainContent = document.querySelector('.application-main');
  if (mainContent) {
    mainContent.appendChild(sidebar);
  }
  
  // 加载并应用之前的侧边栏状态
  chrome.storage.sync.get(['sidebarCollapsed'], function(result) {
    if (result.sidebarCollapsed) {
      toggleSidebar();
    }
  });
  
  // 添加收起/展开按钮点击事件
  toggleBtn.addEventListener('click', toggleSidebar);
}

// 切换侧边栏的收起/展开状态
function toggleSidebar() {
  var sidebar = document.getElementById('github-stars-sidebar');
  var toggleBtn = document.getElementById('sidebar-toggle');
  var tagList = document.getElementById('tag-list');
  
  if (!sidebar || !toggleBtn || !tagList) {
    return;
  }
  
  // 切换侧边栏状态
  sidebar.classList.toggle('collapsed');
  
  // 更新按钮图标
  if (sidebar.classList.contains('collapsed')) {
    toggleBtn.textContent = '▶'; // 收起状态
    tagList.style.display = 'none';
  } else {
    toggleBtn.textContent = '▼'; // 展开状态
    tagList.style.display = '';
  }
  
  // 保存状态到Chrome存储
  chrome.storage.sync.set({
    sidebarCollapsed: sidebar.classList.contains('collapsed')
  });
}

// 更新侧边栏
function updateSidebar() {
  chrome.storage.sync.get(['githubStarsTags'], function(result) {
    var tagsData = result.githubStarsTags || {};
    var tagList = document.getElementById('tag-list');
    
    // 检查tagList是否存在
    if (!tagList) {
      console.log('侧边栏标签列表不存在，跳过更新');
      return;
    }
    
    // 统计标签出现次数
    var tagCounts = {};
    Object.values(tagsData).forEach(function(tags) {
      tags.forEach(function(tag) {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    
    // 清空现有标签
    tagList.innerHTML = '';
    
    // 添加标签到侧边栏
    Object.keys(tagCounts).sort().forEach(function(tag) {
      var tagElement = document.createElement('div');
      tagElement.className = 'sidebar-tag';
      tagElement.innerHTML = tag + ' <span class="tag-count">(' + tagCounts[tag] + ')</span>';
      
      // 添加点击事件，过滤显示带有该标签的仓库
      tagElement.addEventListener('click', function() {
        filterReposByTag(tag);
      });
      
      tagList.appendChild(tagElement);
    });
  });
}

// 根据标签获取仓库并显示跳转选项
function filterReposByTag(tag) {
  console.log('根据标签获取仓库:', tag);
  chrome.storage.sync.get(['githubStarsTags'], function(result) {
    var tagsData = result.githubStarsTags || {};
    
    // 获取所有带有该标签的仓库
    var matchingRepos = [];
    Object.entries(tagsData).forEach(function([repoUrl, tags]) {
      if (tags.includes(tag)) {
        matchingRepos.push(repoUrl);
      }
    });
    
    console.log('匹配到的仓库数量:', matchingRepos.length);
    
    if (matchingRepos.length === 0) {
      console.log('没有找到带有该标签的仓库');
      alert('没有找到带有标签 "' + tag + '" 的仓库');
      return;
    }
    
    // 如果只有一个匹配的仓库，直接跳转到该仓库
    if (matchingRepos.length === 1) {
      console.log('只有一个匹配的仓库，直接跳转:', matchingRepos[0]);
      window.location.href = matchingRepos[0];
      return;
    }
    
    // 如果有多个匹配的仓库，显示一个选择列表
    var repoList = matchingRepos.map(function(repoUrl) {
      var repoName = repoUrl.split('/').slice(-2).join('/');
      return '<div class="repo-option" data-repo-url="' + repoUrl + '">' + repoName + '</div>';
    }).join('');
    
    // 创建选择列表容器
    var repoSelectContainer = document.createElement('div');
    repoSelectContainer.className = 'repo-select-container';
    repoSelectContainer.innerHTML = `
      <div class="repo-select-header">
        <h4>选择要跳转的仓库</h4>
        <button class="close-btn">×</button>
      </div>
      <div class="repo-select-list">
        ${repoList}
      </div>
    `;
    
    // 添加样式
    var style = document.createElement('style');
    style.textContent = `
      .repo-select-container {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background-color: white;
        border: 1px solid #e1e4e8;
        border-radius: 6px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        width: 400px;
        max-height: 400px;
        z-index: 10000;
      }
      
      .repo-select-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        border-bottom: 1px solid #e1e4e8;
      }
      
      .repo-select-header h4 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
      }
      
      .close-btn {
        background: none;
        border: none;
        font-size: 20px;
        cursor: pointer;
        color: #6a737d;
      }
      
      .close-btn:hover {
        color: #24292e;
      }
      
      .repo-select-list {
        padding: 8px 0;
        overflow-y: auto;
        max-height: 340px;
      }
      
      .repo-option {
        padding: 12px 16px;
        cursor: pointer;
        font-size: 14px;
      }
      
      .repo-option:hover {
        background-color: #f6f8fa;
      }
    `;
    
    // 添加事件监听
    repoSelectContainer.querySelector('.close-btn').addEventListener('click', function() {
      document.body.removeChild(repoSelectContainer);
      document.head.removeChild(style);
    });
    
    repoSelectContainer.querySelectorAll('.repo-option').forEach(function(option) {
      option.addEventListener('click', function() {
        var repoUrl = this.dataset.repoUrl;
        console.log('跳转到仓库:', repoUrl);
        window.location.href = repoUrl;
      });
    });
    
    // 添加到页面
    document.head.appendChild(style);
    document.body.appendChild(repoSelectContainer);
  });
}

// 监听存储变化，更新UI
chrome.storage.onChanged.addListener(function(changes, namespace) {
  if (namespace === 'sync' && changes.githubStarsTags) {
    loadTags();
    updateSidebar();
  }
});

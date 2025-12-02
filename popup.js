// GitHub Stars Tagger 弹出页面脚本
// 用于显示标签和仓库列表，支持跳转到对应仓库

// 初始化页面
function initPopup() {
    // 加载标签数据
    loadTags();
    
    // 加载仓库数据
    loadRepos();
    
    // 绑定标签切换事件
    bindTabEvents();
}

// 绑定标签切换事件
function bindTabEvents() {
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;
            
            // 移除所有活动状态
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // 添加当前活动状态
            tab.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
}

// 加载标签数据
function loadTags() {
    chrome.storage.sync.get(['githubStarsTags'], (result) => {
        const tagsData = result.githubStarsTags || {};
        const tagList = document.getElementById('tag-list');
        
        // 统计标签出现次数
        const tagCounts = {};
        Object.values(tagsData).forEach((tags) => {
            tags.forEach((tag) => {
                tagCounts[tag] = (tagCounts[tag] || 0) + 1;
            });
        });
        
        // 清空现有标签
        tagList.innerHTML = '';
        
        // 如果没有标签，显示空状态
        if (Object.keys(tagCounts).length === 0) {
            tagList.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8z" fill="currentColor"/>
                        <path d="M8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4zm0 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" fill="currentColor"/>
                    </svg>
                    暂无标签
                </div>
            `;
            return;
        }
        
        // 添加标签到列表
        Object.keys(tagCounts).sort().forEach((tag) => {
            const tagElement = document.createElement('div');
            tagElement.className = 'tag-item';
            tagElement.innerHTML = `
                <span class="tag-name">${tag}</span>
                <span class="tag-count">${tagCounts[tag]}</span>
            `;
            
            // 添加点击事件，过滤显示带有该标签的仓库
            tagElement.addEventListener('click', () => {
                // 切换到仓库标签页
                document.querySelector('.tab[data-tab="repos"]').click();
                
                // 过滤仓库列表
                filterReposByTag(tag);
            });
            
            tagList.appendChild(tagElement);
        });
    });
}

// 加载仓库数据
function loadRepos() {
    chrome.storage.sync.get(['githubStarsTags'], (result) => {
        const tagsData = result.githubStarsTags || {};
        const repoList = document.getElementById('repo-list');
        
        // 清空现有仓库
        repoList.innerHTML = '';
        
        // 如果没有仓库，显示空状态
        if (Object.keys(tagsData).length === 0) {
            repoList.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 1 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z" fill="currentColor"/>
                    </svg>
                    暂无带标签的仓库
                </div>
            `;
            return;
        }
        
        // 添加仓库到列表
        Object.keys(tagsData).forEach((repoUrl) => {
            const tags = tagsData[repoUrl];
            if (tags.length === 0) return;
            
            // 从URL中提取仓库名称
            const repoName = repoUrl.split('/').slice(-2).join('/');
            
            const repoElement = document.createElement('a');
            repoElement.className = 'repo-item';
            repoElement.href = repoUrl;
            repoElement.target = '_blank';
            
            // 创建标签HTML
            const tagsHtml = tags.map(tag => `<span class="repo-tag">${tag}</span>`).join('');
            
            repoElement.innerHTML = `
                <div class="repo-name">${repoName}</div>
                <div class="repo-desc">${repoUrl}</div>
                <div class="repo-tags">${tagsHtml}</div>
            `;
            
            repoList.appendChild(repoElement);
        });
    });
}

// 根据标签过滤仓库
function filterReposByTag(tag) {
    chrome.storage.sync.get(['githubStarsTags'], (result) => {
        const tagsData = result.githubStarsTags || {};
        const repoList = document.getElementById('repo-list');
        
        // 清空现有仓库
        repoList.innerHTML = '';
        
        // 过滤出带有指定标签的仓库
        const filteredRepos = Object.entries(tagsData).filter(([repoUrl, tags]) => {
            return tags.includes(tag);
        });
        
        // 如果没有匹配的仓库，显示空状态
        if (filteredRepos.length === 0) {
            repoList.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8z" fill="currentColor"/>
                        <path d="M8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4zm0 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" fill="currentColor"/>
                    </svg>
                    没有找到带有该标签的仓库
                </div>
            `;
            return;
        }
        
        // 添加过滤后的仓库到列表
        filteredRepos.forEach(([repoUrl, tags]) => {
            // 从URL中提取仓库名称
            const repoName = repoUrl.split('/').slice(-2).join('/');
            
            const repoElement = document.createElement('a');
            repoElement.className = 'repo-item';
            repoElement.href = repoUrl;
            repoElement.target = '_blank';
            
            // 创建标签HTML
            const tagsHtml = tags.map(tag => `<span class="repo-tag">${tag}</span>`).join('');
            
            repoElement.innerHTML = `
                <div class="repo-name">${repoName}</div>
                <div class="repo-desc">${repoUrl}</div>
                <div class="repo-tags">${tagsHtml}</div>
            `;
            
            repoList.appendChild(repoElement);
        });
    });
}

// 监听存储变化，更新UI
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync' && changes.githubStarsTags) {
        loadTags();
        loadRepos();
    }
});

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', initPopup);

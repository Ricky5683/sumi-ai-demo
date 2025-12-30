const { createApp, ref, computed, onMounted, nextTick } = Vue;

createApp({
    setup() {
        const isMobile = ref(window.innerWidth < 768);
        const currentTab = ref('chat'); 
        const activeChat = ref(null);
        const inputMessage = ref('');
        const isAiSidebarOpen = ref(false);
        const aiSidebarTab = ref('analysis'); 
        const isVoiceMode = ref(false);
        const voiceTranscript = ref('');
        const isFocusInput = ref(false);
        const showFocusModal = ref(false);
        
        // Updated Avatar URL for 'Felix' (The PM User)
        const myAvatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=FelixPM&backgroundColor=b6e3f4';

        // Watchlist
        const watchlist = ref({
            keywords: ['AI 原型', 'Q4 规划', '紧急', '预算', '审批'],
            users: [
                { id: 2, name: '李总', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Boss' },
                { id: 10, name: '张总', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ZhangVP' }
            ],
            groups: [
                { id: 3, name: '产品研发群', avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=Product' }
            ]
        });
        const newWatchKeyword = ref('');

        // Analysis Mock Data
        const currentAnalysis = ref({
            sentiment: '急切 / 关注结果',
            quote: '下周一之前把新的 AI 原型发给我确认一下，最好能演示。',
            insights: [
                { text: '下周一之前', analysis: '明确的时间节点，剩余时间不多，属于高优任务。' },
                { text: '确认', analysis: '决策环节，需要预留修改时间。' },
                { text: '最好能演示', analysis: '潜在核心诉求：不仅仅看文档，更希望看到可交互的实物，用于向上汇报。' }
            ],
            coreIntent: '李总希望在董事会前拿到可展示的成果，以确保项目资源支持。',
            replySuggestions: [
                '明白。我已经准备了可交互的 Demo，周一上午为您演示，您看时间方便吗？',
                '收到。Demo 核心功能已完成，正在优化细节，周一前一定发您。',
                '好的。需要我准备会议室和投屏设备进行正式演示吗？'
            ]
        });

        const knowledgeQuery = ref('');
        const knowledgeHistory = ref([
            { id: 1, type: 'ai', content: '你好！我是 Sumi 企业知识助手。已整合内部 Wiki、飞书文档、Jira 及 12,403 条授权聊天记录。你可以问我任何关于公司流程、项目进度或业务知识的问题。' }
        ]);

        // Personal Avatar State
        const avatarStats = ref({
            progress: 35, 
            role: '产品经理',
            chatCount: 342, 
            targetChatCount: 500, 
            personalKnowledge: 124,
            corpKnowledge: 56,
            lastUpdate: '2小时前',
            isLearning: false,
            isUnlocked: false,
            personalStyle: '' 
        });

        // Scope Settings (Permissions)
        const avatarScope = ref({
            orgs: [
                { id: 'dept-1', name: '产品部 (全员)', type: 'org', enabled: false, icon: 'fa-sitemap' },
                { id: 'dept-2', name: '设计部 (全员)', type: 'org', enabled: false, icon: 'fa-sitemap' }
            ],
            groups: [
                { id: 'group-1', name: 'Sumi 项目组', type: 'group', enabled: true, icon: 'fa-users' },
                { id: 'group-2', name: 'UI 设计组', type: 'group', enabled: true, icon: 'fa-users' }
            ],
            users: [
                { id: 'user-2', name: '李总', type: 'user', enabled: false, icon: 'fa-user' }
            ]
        });

        const avatarActivities = ref([
            { id: 1, type: 'reply', chat: '产品研发群', summary: '解释了新版交互逻辑', content: '关于这个问题，按照 PRD v2.1 的定义，点击头像应该跳转到个人详情页，而不是设置页。', time: '14:20' },
            { id: 2, type: 'summary', chat: '市场部对接', summary: '待确认事项', content: '对方询问 Q4 推广预算，建议转给 @李总 确认。', time: '11:05' }
        ]);
        
        // Encyclopedia Data
        const encyclopediaTerms = {
            'Q4 规划': {
                title: 'Q4 季度规划',
                desc: '公司第四季度的战略目标设定，重点在于提升 AI 产品线的市场占有率及用户活跃度。',
                source: '企业战略部'
            },
            'AI 原型': {
                title: 'AI 智能交互原型',
                desc: '代号 Project X，旨在通过 LLM 能力重构现有的 IM 交互体验。',
                source: '产品研发中心'
            },
            'OKR': {
                title: 'OKR',
                desc: 'Objectives and Key Results，目标与关键结果管理法。',
                source: '人力资源部'
            }
        };

        const popover = ref({ show: false, x: 0, y: 0, term: null });
        const contextMenu = ref({ show: false, x: 0, y: 0, message: null });

        // Mock Data: Chats
        const chats = ref([
            {
                id: 2,
                name: '李总',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Boss',
                lastMessage: '下周一之前把新的 AI 原型发给我确认一下...',
                time: '10:30',
                unread: 1,
                priority: 'high',
                type: 'private',
                messages: [
                    { id: 1, sender: '李总', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Boss', content: '小王，咱们的 Q4 规划 进行得怎么样了？', time: '10:00', isSelf: false },
                    { id: 2, sender: '我', avatar: myAvatar, content: '正在收尾，预计明天可以发出一版初稿。', time: '10:05', isSelf: true },
                    { id: 3, sender: '李总', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Boss', content: '好的，重点关注一下 AI 原型 的部分，这个是董事会关注的重点。', time: '10:06', isSelf: false },
                    { id: 4, sender: '李总', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Boss', content: '下周一之前把新的 AI 原型发给我确认一下，最好能演示。', time: '10:30', isSelf: false },
                ]
            },
            {
                id: 3,
                name: '产品研发群',
                avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=Product',
                lastMessage: '张三: @我 这里的设计稿似乎有点问题...',
                time: '09:45',
                unread: 5,
                priority: 'medium',
                type: 'group',
                members: 14,
                messages: [
                    { id: 1, sender: '张三', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zhang', content: '@我 这里的设计稿似乎有点问题，移动端的适配没做好。', time: '09:45', isSelf: false }
                ]
            },
            {
                id: 1,
                name: '行政助手',
                avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Admin',
                lastMessage: '您的报销单已通过审批',
                time: '昨天',
                unread: 0,
                priority: 'low',
                type: 'bot',
                messages: []
            },
        ]);

        const currentDate = new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });

        const sortedChats = computed(() => {
            return [...chats.value].sort((a, b) => {
                if (a.unread > 0 && b.unread === 0) return -1;
                if (a.unread === 0 && b.unread > 0) return 1;
                return 0;
            });
        });

        window.addEventListener('resize', () => {
            isMobile.value = window.innerWidth < 768;
        });

        // Methods
        const openChat = (chat) => {
            activeChat.value = chat;
            scrollToBottom('messages-container');
            if (chat.id === 2 && !isMobile.value) {
                isAiSidebarOpen.value = true;
                aiSidebarTab.value = 'analysis';
            } else {
                isAiSidebarOpen.value = false;
            }
        };

        const openChatById = (id) => {
            const chat = chats.value.find(c => c.id === id);
            if (chat) {
                currentTab.value = 'chat';
                openChat(chat);
            }
        };

        const closeChat = () => {
            activeChat.value = null;
            isAiSidebarOpen.value = false;
        };

        const sendMessage = () => {
            if (!inputMessage.value.trim()) return;
            activeChat.value.messages.push({
                id: Date.now(),
                sender: '我',
                avatar: myAvatar,
                content: inputMessage.value,
                time: new Date().toLocaleTimeString('zh-CN', {hour: '2-digit', minute:'2-digit'}),
                isSelf: true
            });
            inputMessage.value = '';
            scrollToBottom('messages-container');
        };

        const sendKnowledgeQuery = () => {
            if (!knowledgeQuery.value.trim()) return;
            knowledgeHistory.value.push({ id: Date.now(), type: 'user', content: knowledgeQuery.value });
            const q = knowledgeQuery.value;
            knowledgeQuery.value = '';
            setTimeout(() => scrollToBottom('knowledge-container'), 100);
            setTimeout(() => {
                knowledgeHistory.value.push({
                    id: Date.now() + 1,
                    type: 'ai',
                    content: `基于搜索到的 3 篇飞书文档和 2 个相关 Jira 单子：\n\n关于"${q}"，目前公司的政策是...`
                });
                scrollToBottom('knowledge-container');
            }, 1500);
        };

        const applyReply = (text) => {
            inputMessage.value = text;
        };

        const polishText = () => {
            inputMessage.value = "收到。关于新的 AI 原型，我已经完成了初步设计，计划在下周一前发送给您审核。";
        };

        const toggleAiSidebar = () => {
            isAiSidebarOpen.value = !isAiSidebarOpen.value;
        };

        // Updated Learning Simulation
        const startAvatarLearning = () => {
            // Simulate adding authorization data
            if (avatarStats.value.chatCount < avatarStats.value.targetChatCount) {
                avatarStats.value.isLearning = true;
                setTimeout(() => {
                    const increment = 100;
                    avatarStats.value.chatCount += increment;
                    avatarStats.value.isLearning = false;
                    
                    if (avatarStats.value.chatCount >= avatarStats.value.targetChatCount) {
                        avatarStats.value.isUnlocked = true;
                        // Start formation progress
                        avatarStats.value.progress = 10; 
                    }
                }, 1000);
            } else {
                // Evolution logic
                avatarStats.value.isLearning = true;
                setTimeout(() => {
                    avatarStats.value.isLearning = false;
                    avatarStats.value.progress = Math.min(100, avatarStats.value.progress + 15);
                    avatarStats.value.lastUpdate = '刚刚';
                }, 2000);
            }
        };
        
        const savePersonalStyle = () => {
            // Mock save
            const btn = document.getElementById('save-style-btn');
            if(btn) {
                const originalText = btn.innerHTML;
                btn.innerHTML = '<i class="fa-solid fa-check"></i> 已更新';
                btn.classList.add('bg-green-500', 'text-white');
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.classList.remove('bg-green-500', 'text-white');
                }, 2000);
            }
        };

        const scrollToBottom = (elementId) => {
            nextTick(() => {
                const container = document.getElementById(elementId);
                if (container) {
                    container.scrollTop = container.scrollHeight;
                }
            });
        };

        const toggleVoiceMode = () => {
            isVoiceMode.value = !isVoiceMode.value;
            if (isVoiceMode.value) {
                voiceTranscript.value = "";
                simulateVoiceRecognition();
            }
        };

        const simulateVoiceRecognition = () => {
            const phrases = ["给", "李总", "发消息", "说", "我", "已经", "搞定了"];
            let i = 0;
            const interval = setInterval(() => {
                if (!isVoiceMode.value) {
                    clearInterval(interval);
                    return;
                }
                if (i < phrases.length) {
                    voiceTranscript.value += phrases[i];
                    i++;
                } else {
                    clearInterval(interval);
                    setTimeout(() => {
                        isVoiceMode.value = false;
                        openChatById(2); 
                        inputMessage.value = "我已经搞定了";
                    }, 1000);
                }
            }, 300);
        };

        const parseMessageContent = (content, isSelf) => {
            let parsed = content;
            Object.keys(encyclopediaTerms).forEach(term => {
                const regex = new RegExp(term, 'g');
                parsed = parsed.replace(regex, `<span class="encyclopedia-term" data-term="${term}">${term}</span>`);
            });
            return parsed;
        };
        
        const getHighlightedQuote = () => {
            let html = currentAnalysis.value.quote;
            currentAnalysis.value.insights.forEach(insight => {
                 html = html.replace(insight.text, `<span class="border-b-2 border-dashed border-violet-400 font-bold text-violet-700 cursor-help" title="${insight.analysis}">${insight.text}</span>`);
            });
            return html;
        };

        const handleGlobalClick = (e) => {
            if (popover.value.show && !e.target.closest('.encyclopedia-term')) {
                popover.value.show = false;
            }
            if (contextMenu.value.show && !e.target.closest('.context-menu')) { 
                closeContextMenu();
            }
            if (e.target.classList.contains('encyclopedia-term')) {
                const termKey = e.target.getAttribute('data-term');
                const termData = encyclopediaTerms[termKey];
                if (termData) {
                    const rect = e.target.getBoundingClientRect();
                    popover.value = { show: true, x: rect.left, y: rect.bottom + 5, term: termData };
                    if (popover.value.x + 320 > window.innerWidth) popover.value.x = window.innerWidth - 330;
                }
            }
        };

        const showContextMenu = (e, msg) => {
            contextMenu.value = { show: true, x: e.clientX, y: e.clientY, message: msg };
        };

        const closeContextMenu = () => {
            contextMenu.value.show = false;
        };

        const askAiFromContext = () => {
            const msg = contextMenu.value.message;
            if(msg) {
                currentTab.value = 'knowledge';
                knowledgeQuery.value = `请解释一下"${msg.content}"的相关背景`;
                sendKnowledgeQuery();
                closeContextMenu();
            }
        };
        
        const addKeyword = () => {
            if (newWatchKeyword.value.trim()) {
                watchlist.value.keywords.push(newWatchKeyword.value.trim());
                newWatchKeyword.value = '';
            }
        };
        
        const removeKeyword = (index) => {
            watchlist.value.keywords.splice(index, 1);
        };

        onMounted(() => {
            document.addEventListener('click', handleGlobalClick);
        });

        return {
            isMobile,
            currentTab,
            activeChat,
            chats,
            sortedChats,
            inputMessage,
            isAiSidebarOpen,
            aiSidebarTab,
            isVoiceMode,
            voiceTranscript,
            isFocusInput,
            currentDate,
            popover,
            contextMenu,
            knowledgeQuery,
            knowledgeHistory,
            avatarStats,
            avatarActivities,
            avatarScope,
            watchlist,
            newWatchKeyword,
            showFocusModal,
            currentAnalysis,
            myAvatar,
            openChat,
            openChatById,
            closeChat,
            sendMessage,
            sendKnowledgeQuery,
            applyReply,
            polishText,
            toggleAiSidebar,
            startAvatarLearning,
            savePersonalStyle,
            toggleVoiceMode,
            parseMessageContent,
            showContextMenu,
            closeContextMenu,
            askAiFromContext,
            getHighlightedQuote,
            addKeyword,
            removeKeyword
        };
    }
}).mount('#app');
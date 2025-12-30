let allComments = []; 

const inputArea = document.getElementById('myInput');
const postButton = document.getElementById('btnPost');
const viewList = document.getElementById('comment-list');
const counter = document.getElementById('words-limit');

function refreshView() {
    viewList.innerHTML = '';
    
    allComments.forEach(item => {
        const card = document.createElement('div');
        card.className = 'note-card'; 

        card.innerHTML = `
            <div class="note-body">${item.content}</div>
            <div class="note-footer">
                <span class="date-text">${item.time}</span>
                <div class="actions">
                    <button class="action-btn like-btn" onclick="doLike(${item.id})">
                        💖 <span id="num-${item.id}">${item.likes || 0}</span>
                    </button>
                    <button class="action-btn del-btn" onclick="removeNote(${item.id})">
                        🗑️
                    </button>
                </div>
            </div>
        `;
        viewList.appendChild(card);
    });
}

function fetchComments() {
    fetch('api/list')
        .then(r => r.json())
        .then(data => {
            allComments = data;
            refreshView();
        })
        .catch(e => console.error("Network Error", e));
}

window.doLike = function(pid) {
    fetch(`api/thumbs-up/${pid}`, { method: 'POST' })
        .then(r => r.json())
        .then(res => {
            if (res.done) {
                const numTag = document.getElementById(`num-${pid}`);
                let current = parseInt(numTag.innerText);
                numTag.innerText = current + 1;
            }
        });
}

window.removeNote = function(pid) {
    if(!confirm("真的要删掉这条秘密吗？")) return;
    
    fetch(`api/remove/${pid}`, { method: 'DELETE' })
        .then(() => fetchComments());
}

postButton.onclick = function() {
    const val = inputArea.value.trim();
    if(val.length === 0) {
        alert("写点什么吧，不要发空内容哦~");
        return;
    }

    postButton.disabled = true;
    fetch('api/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: val })
    }).then(() => {
        inputArea.value = '';
        counter.innerText = '0/200';
        fetchComments();
    }).finally(() => {
        postButton.disabled = false;
    });
}

inputArea.oninput = function() {
    counter.innerText = this.value.length + "/200";
}

fetchComments();
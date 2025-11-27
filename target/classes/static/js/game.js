document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('puzzle-container');
  const shuffleBtn = document.getElementById('shuffle-btn');

  // 获取原始拼图块（包含空格）
  const originalPieces = Array.from(container.children);

  // 存储当前拼图块
  let pieces = [...originalPieces];

  // 初始洗牌（确保可解）
  shufflePieces();

  // 洗牌按钮事件
  shuffleBtn.addEventListener('click', shufflePieces);

  // 初始化点击事件绑定
  function bindPuzzleEvents() {
    // 移除旧的事件监听器
    pieces.forEach(piece => {
      piece.removeEventListener('click', piece.clickHandler);
    });

    // 绑定新的事件监听器
    pieces.forEach(piece => {
      if (!piece.classList.contains('empty')) {
        // 创建唯一的处理函数引用
        piece.clickHandler = () => movePiece(piece);
        piece.addEventListener('click', piece.clickHandler);
      }
    });
  }

  // 可解的洗牌算法（确保每次洗牌后拼图可解）
  function shufflePieces() {
    // 1. 生成可解的排列
    let puzzleState = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    let inversions;

    do {
      // 创建随机排列
      let shuffled = [...puzzleState];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      // 计算逆序数（不考虑空格）
      inversions = 0;
      for (let i = 0; i < shuffled.length; i++) {
        if (shuffled[i] === 0) continue;
        for (let j = i + 1; j < shuffled.length; j++) {
          if (shuffled[j] !== 0 && shuffled[i] > shuffled[j]) {
            inversions++;
          }
        }
      }

      // 仅接受逆序数为偶数的排列（可解）
      if (inversions % 2 === 0) {
        puzzleState = shuffled;
        break;
      }
    } while (true);

    // 2. 根据可解状态排列拼图块
    const newPieces = [];
    const pieceMap = new Map();

    // 创建从数字到拼图块的映射
    originalPieces.forEach(piece => {
      const value = piece.textContent === '' ? 0 : parseInt(piece.textContent);
      pieceMap.set(value, piece);
    });

    // 按照可解状态排列拼图块
    puzzleState.forEach(val => {
      const piece = pieceMap.get(val);
      newPieces.push(piece);
    });

    // 3. 更新DOM
    container.innerHTML = '';
    pieces = newPieces;
    pieces.forEach(piece => container.appendChild(piece));

    // 4. 重新绑定点击事件
    bindPuzzleEvents();
  }

  // 移动拼图块
  function movePiece(piece) {
    const emptyPiece = container.querySelector('.empty');
    const pieceIndex = Array.from(container.children).indexOf(piece);
    const emptyIndex = Array.from(container.children).indexOf(emptyPiece);

    // 简单的移动规则：只能移动相邻块
    if (isAdjacent(pieceIndex, emptyIndex)) {
      // 交换位置（使用更高效的DOM操作方法）
      const newOrder = [...container.children];
      [newOrder[pieceIndex], newOrder[emptyIndex]] =
          [newOrder[emptyIndex], newOrder[pieceIndex]];

      // 重新插入所有元素
      container.innerHTML = '';
      newOrder.forEach(el => container.appendChild(el));

      // 更新pieces数组
      pieces = Array.from(container.children);

      // 重新绑定事件（因为DOM元素被重新添加）
      bindPuzzleEvents();

      // 每次移动后检查是否完成
      checkWin();
    }
  }

  // 检查相邻关系
  function isAdjacent(index1, index2) {
    const row1 = Math.floor(index1 / 3);
    const col1 = index1 % 3;
    const row2 = Math.floor(index2 / 3);
    const col2 = index2 % 3;

    return (
        (Math.abs(row1 - row2) === 1 && col1 === col2) ||
        (Math.abs(col1 - col2) === 1 && row1 === row2)
    );
  }

  // 检查是否完成拼图的功能
  function checkWin() {
    // 获取所有拼图块
    const puzzleBlocks = Array.from(container.children);

    // 目标顺序：[1, 2, 3, 4, 5, 6, 7, 8, 'empty']
    const winningSequence = [1, 2, 3, 4, 5, 6, 7, 8, 0];

    // 检查每个位置的值是否匹配
    for (let i = 0; i < puzzleBlocks.length; i++) {
      const piece = puzzleBlocks[i];

      // 获取拼图块的数字值（空格为0）
      let pieceValue;
      if (piece.classList.contains('empty')) {
        pieceValue = 0;
      } else {
        pieceValue = parseInt(piece.textContent);
      }

      // 检查是否与目标值匹配
      if (pieceValue !== winningSequence[i]) {
        return; // 只要有一个不匹配就退出
      }
    }

    // 所有拼图块都匹配，游戏胜利
    setTimeout(() => {
      // 添加视觉反馈
      container.classList.add('win-animation');

      // 创建胜利信息弹窗
      const winBanner = document.createElement('div');
      winBanner.className = 'win-banner';
      winBanner.innerHTML = `
                <div class="win-content">
                    <h2>恭喜你完成拼图!</h2>
                    <p>你真是太厉害了!</p>
                    <button id="play-again">再玩一次</button>
                </div>
            `;
      document.body.appendChild(winBanner);

      // 修复：立即绑定"再玩一次"按钮事件（使用事件代理）
      winBanner.querySelector('#play-again').addEventListener('click', () => {
        winBanner.remove();
        container.classList.remove('win-animation');
        shufflePieces();
      });
    }, 300);
  }

  // 初始事件绑定
  bindPuzzleEvents();
});
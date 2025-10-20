import API from './api.js';
import { showAlert, confirmAction, getInputValue, setInputValue, hideModal, debounce } from './utils.js';

const api = new API();

/**
 * Загружает потенциальных друзей (исключая текущего пользователя и существующих друзей)
 * @param {string} userId - ID пользователя
 * @returns {Promise<void>}
 */
const loadPotentialFriends = async (userId) => {
  try {
    const [usersResult, friendsResult] = await Promise.all([
      api.getUsers(),
      api.getUserFriends(userId)
    ]);
    
    if (usersResult.success) {
      const allUsers = usersResult.data;
      const existingFriendIds = friendsResult.success 
        ? friendsResult.data.map(f => f.id) 
        : [];
      
      // Фильтруем: исключаем самого пользователя и уже добавленных друзей
      const potentialFriends = allUsers.filter(
        u => u.id !== userId && !existingFriendIds.includes(u.id)
      );
      
      // Сохраняем в глобальную переменную для поиска
      window.allPotentialFriends = potentialFriends;
      
      // Отображаем список
      displayFriendsList(potentialFriends);
    }
  } catch (error) {
    console.error('Ошибка при загрузке пользователей:', error);
    showAlert('Ошибка при загрузке списка пользователей: ' + error.message, 'danger');
  }
};

/**
 * Отображает список потенциальных друзей в select
 * @param {Array} users - Массив пользователей
 * @returns {void}
 */
const displayFriendsList = (users) => {
  const select = document.getElementById('friendSelect');
  select.innerHTML = '';
  
  if (users.length === 0) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'Нет доступных пользователей';
    option.disabled = true;
    select.appendChild(option);
    return;
  }
  
  users.forEach(user => {
    const option = document.createElement('option');
    option.value = user.id;
    option.textContent = `${user.firstName} ${user.lastName} (${user.email})`;
    select.appendChild(option);
  });
};

/**
 * Фильтрует список потенциальных друзей по поисковому запросу
 * @returns {void}
 */
const filterFriendsList = () => {
  const searchQuery = getInputValue('friendSearch').toLowerCase();
  
  if (!window.allPotentialFriends) return;
  
  const filtered = window.allPotentialFriends.filter(user => {
    const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
    const email = user.email.toLowerCase();
    return fullName.includes(searchQuery) || email.includes(searchQuery);
  });
  
  displayFriendsList(filtered);
};

/**
 * Создает HTML карточку друга
 * @param {Object} friend - Объект друга
 * @param {string} userId - ID текущего пользователя
 * @returns {string} HTML карточка
 */
const createFriendCard = (friend, userId) => {
  // Получаем цвет аватара (используем встроенную функцию если есть)
  const getAvatarColor = window.getAvatarColor || ((name) => {
    const colors = ['blue', 'slate', 'emerald', 'amber', 'rose', 'violet'];
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  });
  
  const getInitials = window.getInitials || ((firstName, lastName) => {
    const first = firstName ? firstName.charAt(0).toUpperCase() : '';
    const last = lastName ? lastName.charAt(0).toUpperCase() : '';
    return `${first}${last}`;
  });
  
  const avatarColor = getAvatarColor(friend.firstName + friend.lastName);
  const initials = getInitials(friend.firstName, friend.lastName);
  
  const avatarHTML = friend.photo
    ? `<img src="${friend.photo}" alt="${friend.firstName}" class="rounded-circle me-3" width="50" height="50">`
    : `<div class="user-avatar-initials avatar-md avatar-${avatarColor} me-3">${initials}</div>`;
  
  return `
    <div class="col-md-4" data-friend-id="${friend.id}">
      <div class="card h-100">
        <div class="card-body">
          <div class="d-flex align-items-center mb-2">
            ${avatarHTML}
            <div>
              <h6 class="mb-0">${friend.firstName} ${friend.lastName}</h6>
              <small class="text-muted">${friend.email}</small>
            </div>
          </div>
          <button class="btn btn-sm btn-danger remove-friend w-100" data-user-id="${userId}" data-friend-id="${friend.id}">
            Удалить из друзей
          </button>
        </div>
      </div>
    </div>
  `;
};

/**
 * Перезагружает список друзей пользователя
 * @param {string} userId - ID пользователя
 * @returns {Promise<void>}
 */
const refreshFriendsList = async (userId) => {
  try {
    const result = await api.getUserFriends(userId);
    
    if (result.success && result.data.length > 0) {
      // Получаем данные всех друзей
      const friendIds = result.data.map(f => f.id);
      const usersResult = await api.getUsers();
      const allUsers = usersResult.data;
      
      const friends = allUsers.filter(u => friendIds.includes(u.id));
      
      // Обновляем количество друзей
      document.getElementById('friendsCount').textContent = friends.length;
      
      // Если список был пустым, показываем новый контент
      const alertDiv = document.querySelector('.alert-info');
      if (alertDiv) {
        alertDiv.remove();
      }
      
      // Если не было контейнера friendsList, создаем его
      let friendsList = document.getElementById('friendsList');
      if (!friendsList) {
        friendsList = document.createElement('div');
        friendsList.id = 'friendsList';
        friendsList.className = 'row g-3';
        const main = document.querySelector('main');
        main.appendChild(friendsList);
      }
      
      // Добавляем новую карточку друга
      const newFriend = friends[friends.length - 1];
      const friendCard = createFriendCard(newFriend, userId);
      
      // Вставляем с анимацией
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = friendCard;
      const card = tempDiv.firstElementChild;
      friendsList.appendChild(card);
      
      // Анимация появления
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.style.transition = 'all 0.3s ease';
      
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, 50);
      
      // Привязываем обработчик удаления
      const removeBtn = card.querySelector('.remove-friend');
      if (removeBtn) {
        removeBtn.addEventListener('click', () => {
          removeFriend(userId, newFriend.id);
        });
      }
      
      // Перезагружаем список потенциальных друзей
      await loadPotentialFriends(userId);
    }
  } catch (error) {
    console.error('Ошибка при перезагрузке друзей:', error);
  }
};

/**
 * Добавляет друга пользователю
 * @returns {Promise<void>}
 */
const addFriend = async () => {
  const userId = getInputValue('friendUserId');
  const friendId = getInputValue('friendSelect');
  
  if (!friendId) {
    showAlert('Пожалуйста, выберите пользователя', 'warning');
    return;
  }
  
  try {
    const result = await api.addFriend(userId, friendId);
    
    if (result.success) {
      hideModal('addFriendModal');
      showAlert('Друг успешно добавлен!', 'success');
      
      // Очищаем поле поиска и сбрасываем выбор
      setInputValue('friendSearch', '');
      setInputValue('friendSelect', '');
      
      // Перезагружаем список друзей
      await refreshFriendsList(userId);
    }
  } catch (error) {
    showAlert('Ошибка при добавлении друга: ' + error.message, 'danger');
  }
};

/**
 * Удаляет друга из списка друзей пользователя
 * @param {string} userId - ID пользователя
 * @param {string} friendId - ID друга для удаления
 * @returns {Promise<void>}
 */
const removeFriend = async (userId, friendId) => {
  if (!confirmAction('Вы уверены, что хотите удалить этого пользователя из друзей?')) {
    return;
  }
  
  try {
    const result = await api.removeFriend(userId, friendId);
    
    if (result.success) {
      showAlert('Пользователь удален из друзей!', 'success');
      
      // Удаление карточки друга
      const friendCard = document.querySelector(`[data-friend-id="${friendId}"]`);
      if (friendCard) {
        friendCard.style.opacity = '0';
        friendCard.style.transform = 'scale(0.9)';
        setTimeout(() => friendCard.remove(), 300);
      }
      
      // Проверка, есть ли еще друзья и обновляем счетчик
      setTimeout(() => {
        const friendsList = document.getElementById('friendsList');
        const friendsCount = friendsList ? friendsList.children.length : 0;
        
        const countElement = document.getElementById('friendsCount');
        if (countElement) {
          countElement.textContent = friendsCount;
        }
        
        if (friendsCount === 0) {
          // Показываем сообщение о пустом списке
          if (friendsList) friendsList.remove();
          const alert = document.createElement('div');
          alert.className = 'alert alert-info';
          alert.innerHTML = '<i class="bi bi-info-circle"></i> У этого пользователя пока нет друзей';
          document.querySelector('main').appendChild(alert);
        }
      }, 400);
    }
  } catch (error) {
    showAlert('Ошибка при удалении друга: ' + error.message, 'danger');
  }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  // Получаем ID пользователя из hidden input
  const userId = getInputValue('friendUserId');
  
  // Загружаем потенциальных друзей при открытии модального окна
  const addFriendModal = document.getElementById('addFriendModal');
  if (addFriendModal) {
    addFriendModal.addEventListener('show.bs.modal', async () => {
      await loadPotentialFriends(userId);
    });
  }
  
  // Поиск в списке друзей
  const friendSearch = document.getElementById('friendSearch');
  if (friendSearch) {
    friendSearch.addEventListener('input', debounce(filterFriendsList, 300));
  }
  
  // Сохранение друга
  const saveFriendBtn = document.getElementById('saveFriendBtn');
  if (saveFriendBtn) {
    saveFriendBtn.addEventListener('click', addFriend);
  }
  
  // Удаление друга
  const removeButtons = document.querySelectorAll('.remove-friend');
  removeButtons.forEach(button => {
    button.addEventListener('click', () => {
      const userId = button.dataset.userId;
      const friendId = button.dataset.friendId;
      removeFriend(userId, friendId);
    });
  });
  
  // Анимация карточек при загрузке
  const friendCards = document.querySelectorAll('#friendsList > div');
  friendCards.forEach((card, index) => {
    setTimeout(() => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.style.transition = 'all 0.3s ease';
      
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, 50);
    }, index * 100);
  });
});


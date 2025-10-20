import API from './api.js';
import { showAlert, confirmAction, getInputValue, setInputValue, hideModal, clearForm, debounce, isValidEmail } from './utils.js';
const api = new API();

/**
 * Фильтрует пользователей по поисковому запросу, роли и статусу
 * @returns {void}
 */
const filterUsers = () => {
  const searchQuery = getInputValue('searchInput').toLowerCase();
  const roleFilter = getInputValue('roleFilter');
  const statusFilter = getInputValue('statusFilter');
  
  const rows = document.querySelectorAll('#usersTable tbody tr');
  
  rows.forEach(row => {
    const name = row.querySelector('.user-name')?.textContent.toLowerCase() || '';
    const email = row.querySelector('.user-email')?.textContent.toLowerCase() || '';
    const role = row.dataset.role || '';
    const status = row.dataset.status || '';
    
    const matchesSearch = name.includes(searchQuery) || email.includes(searchQuery);
    const matchesRole = !roleFilter || role === roleFilter;
    const matchesStatus = !statusFilter || status === statusFilter;
    
    if (matchesSearch && matchesRole && matchesStatus) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
};

/**
 * Добавляет нового пользователя
 * @returns {Promise<void>}
 */
const addUser = async () => {
  console.log('addUser function called');
  const userData = {
    firstName: getInputValue('firstName'),
    lastName: getInputValue('lastName'),
    email: getInputValue('email'),
    birthDate: getInputValue('birthDate'),
    photo: getInputValue('photo'),
    role: getInputValue('role'),
    status: getInputValue('status'),
  };
  
  console.log('User data to create:', userData);
  
  // Валидация обязательных полей
  if (!userData.firstName || !userData.lastName || !userData.email || !userData.birthDate) {
    showAlert('Пожалуйста, заполните все обязательные поля', 'warning');
    return;
  }
  
  // Валидация email
  if (!isValidEmail(userData.email)) {
    showAlert('Пожалуйста, введите корректный email адрес', 'danger');
    return;
  }
  
  try {
    const result = await api.createUser(userData);
    console.log('Create user result:', result);
    
    if (result.success) {
      hideModal('addUserModal');
      clearForm('addUserForm');
      showAlert('Пользователь успешно добавлен!', 'success');
      
      // Получаем обновленные данные пользователя с сервера
      console.log('Fetching user by ID:', result.data.id);
      const userResult = await api.getUserById(result.data.id);
      console.log('Get user result:', userResult);
      
      if (userResult.success) {
        addUserToTable(userResult.data);
      } else {
        // Если не удалось получить данные, используем то что вернул create
        addUserToTable(result.data);
      }
    }
  } catch (error) {
    console.error('Error in addUser:', error);
    showAlert('Ошибка при добавлении пользователя: ' + error.message, 'danger');
  }
};

/**
 * Добавляет пользователя в таблицу
 * @param {Object} user - Объект пользователя
 * @returns {void}
 */
const addUserToTable = (user) => {
  console.log('Adding user to table:', user);
  const tbody = document.querySelector('#usersTable tbody');
  if (!tbody) {
    console.error('Table body not found');
    return;
  }
  
  const row = createUserRow(user);
  
  // Проверяем, есть ли пустая строка "Пользователи не найдены"
  const emptyRow = tbody.querySelector('tr td[colspan="8"]');
  if (emptyRow) {
    tbody.innerHTML = '';
  }
  
  tbody.insertAdjacentHTML('beforeend', row);
  
  // Добавляем обработчики событий для новой строки
  attachRowEventListeners(user.id);
};

/**
 * Создает HTML строку для пользователя
 * @param {Object} user - Объект пользователя
 * @returns {string} HTML строка
 */
const createUserRow = (user) => {
  const avatarColor = getAvatarColor(user.firstName + user.lastName);
  const initials = getInitials(user.firstName, user.lastName);
  const birthDate = new Date(user.birthDate).toLocaleDateString('ru-RU');
  
  const avatarHTML = user.photo 
    ? `<img src="${user.photo}" alt="${user.firstName}" class="rounded-circle" width="40" height="40">`
    : `<div class="user-avatar-initials avatar-sm avatar-${avatarColor}">${initials}</div>`;
  
  const roleHTML = user.role === 'admin'
    ? '<span class="badge bg-danger">Администратор</span>'
    : '<span class="badge bg-info">Пользователь</span>';
  
  let statusHTML;
  if (user.status === 'active') {
    statusHTML = '<span class="badge bg-success">Активный</span>';
  } else if (user.status === 'blocked') {
    statusHTML = '<span class="badge bg-dark">Заблокирован</span>';
  } else {
    statusHTML = '<span class="badge bg-warning">Не подтвержден</span>';
  }
  
  return `
    <tr data-user-id="${user.id}" data-role="${user.role}" data-status="${user.status}" class="fade-in">
      <td><code class="text-muted small">${user.id.substring(0, 8)}...</code></td>
      <td>${avatarHTML}</td>
      <td class="user-name">${user.firstName} ${user.lastName}</td>
      <td class="user-email">${user.email}</td>
      <td>${birthDate}</td>
      <td>${roleHTML}</td>
      <td>${statusHTML}</td>
      <td>
        <div class="btn-group btn-group-sm" role="group">
          <a href="/users/${user.id}/friends" class="btn btn-outline-primary" title="Просмотр друзей">Друзья</a>
          <a href="/users/${user.id}/friends-news" class="btn btn-outline-info" title="Новости друзей">Новости</a>
          <button class="btn btn-outline-secondary edit-user" data-user-id="${user.id}" title="Редактировать">Изменить</button>
          <button class="btn btn-outline-danger delete-user" data-user-id="${user.id}" title="Удалить">Удалить</button>
        </div>
      </td>
    </tr>
  `;
};

/**
 * Генерирует цвет аватара на основе имени
 * @param {string} name - Имя пользователя
 * @returns {string} Название цвета
 */
const getAvatarColor = (name) => {
  const colors = ['blue', 'slate', 'emerald', 'amber', 'rose', 'violet'];
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

/**
 * Генерирует инициалы из имени и фамилии
 * @param {string} firstName - Имя пользователя
 * @param {string} lastName - Фамилия пользователя
 * @returns {string} Инициалы (1-2 символа)
 */
const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.charAt(0).toUpperCase() : '';
  const last = lastName ? lastName.charAt(0).toUpperCase() : '';
  return `${first}${last}`;
};

/**
 * Привязывает обработчики событий к строке пользователя
 * @param {string} userId - ID пользователя
 * @returns {void}
 */
const attachRowEventListeners = (userId) => {
  const row = document.querySelector(`tr[data-user-id="${userId}"]`);
  if (!row) return;
  
  const editBtn = row.querySelector('.edit-user');
  const deleteBtn = row.querySelector('.delete-user');
  
  if (editBtn) {
    editBtn.addEventListener('click', () => loadUserForEdit(userId));
  }
  
  if (deleteBtn) {
    deleteBtn.addEventListener('click', () => deleteUser(userId));
  }
};

/**
 * Загружает данные пользователя для редактирования
 * @param {string} userId - ID пользователя
 * @returns {Promise<void>}
 */
const loadUserForEdit = async (userId) => {
  try {
    const result = await api.getUserById(userId);
    
    if (result.success) {
      const user = result.data;
      setInputValue('editUserId', user.id);
      setInputValue('editFirstName', user.firstName);
      setInputValue('editLastName', user.lastName);
      setInputValue('editEmail', user.email);
      setInputValue('editBirthDate', user.birthDate);
      setInputValue('editPhoto', user.photo || '');
      setInputValue('editRole', user.role);
      setInputValue('editStatus', user.status);
      
      const modal = new bootstrap.Modal(document.getElementById('editUserModal'));
      modal.show();
    }
  } catch (error) {
    showAlert('Ошибка при загрузке данных пользователя: ' + error.message, 'danger');
  }
};

/**
 * Обновляет данные пользователя
 * @returns {Promise<void>}
 */
const updateUser = async () => {
  const userId = getInputValue('editUserId');
  const userData = {
    firstName: getInputValue('editFirstName'),
    lastName: getInputValue('editLastName'),
    email: getInputValue('editEmail'),
    birthDate: getInputValue('editBirthDate'),
    photo: getInputValue('editPhoto'),
    role: getInputValue('editRole'),
    status: getInputValue('editStatus'),
  };
  
  // Валидация email
  if (userData.email && !isValidEmail(userData.email)) {
    showAlert('Пожалуйста, введите корректный email адрес', 'danger');
    return;
  }
  
  try {
    const result = await api.updateUser(userId, userData);
    
    if (result.success) {
      hideModal('editUserModal');
      showAlert('Пользователь успешно обновлен!', 'success');
      
      // Получаем обновленные данные пользователя с сервера
      const userResult = await api.getUserById(userId);
      if (userResult.success) {
        updateUserInTable(userResult.data);
      } else {
        // Если не удалось получить данные, используем то что вернул update
        updateUserInTable(result.data);
      }
    }
  } catch (error) {
    showAlert('Ошибка при обновлении пользователя: ' + error.message, 'danger');
  }
};

/**
 * Обновляет данные пользователя в таблице
 * @param {Object} user - Объект пользователя
 * @returns {void}
 */
const updateUserInTable = (user) => {
  console.log('Updating user in table:', user);
  const row = document.querySelector(`tr[data-user-id="${user.id}"]`);
  if (!row) {
    console.error('User row not found:', user.id);
    return;
  }
  
  // Обновляем атрибуты строки
  row.dataset.role = user.role;
  row.dataset.status = user.status;
  
  // Создаем новую строку и заменяем
  const newRowHTML = createUserRow(user);
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = newRowHTML;
  const newRow = tempDiv.firstElementChild;
  
  row.replaceWith(newRow);
  
  // Привязываем обработчики событий
  attachRowEventListeners(user.id);
};

/**
 * Удаляет пользователя
 * @param {string} userId - ID пользователя
 * @returns {Promise<void>}
 */
const deleteUser = async (userId) => {
  if (!confirmAction('Вы уверены, что хотите удалить этого пользователя?')) {
    return;
  }
  
  try {
    const result = await api.deleteUser(userId);
    
    if (result.success) {
      showAlert('Пользователь успешно удален!', 'success');
      
      // Удаление строки из таблицы
      const row = document.querySelector(`tr[data-user-id="${userId}"]`);
      if (row) {
        row.style.opacity = '0';
        setTimeout(() => row.remove(), 300);
      }
    }
  } catch (error) {
    showAlert('Ошибка при удалении пользователя: ' + error.message, 'danger');
  }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  console.log('Users.js loaded and DOMContentLoaded fired');
  
  // Активация Bootstrap валидации форм
  const forms = document.querySelectorAll('.needs-validation, #addUserForm, #editUserForm');
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', (event) => {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add('was-validated');
    }, false);
  });
  
  // Поиск
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(filterUsers, 300));
  }
  
  // Фильтры
  const roleFilter = document.getElementById('roleFilter');
  const statusFilter = document.getElementById('statusFilter');
  
  if (roleFilter) {
    roleFilter.addEventListener('change', filterUsers);
  }
  
  if (statusFilter) {
    statusFilter.addEventListener('change', filterUsers);
  }
  
  // Сброс фильтров
  const resetFilters = document.getElementById('resetFilters');
  if (resetFilters) {
    resetFilters.addEventListener('click', () => {
      setInputValue('searchInput', '');
      setInputValue('roleFilter', '');
      setInputValue('statusFilter', '');
      filterUsers();
    });
  }
  
  // Добавление пользователя
  const saveUserBtn = document.getElementById('saveUserBtn');
  console.log('saveUserBtn element:', saveUserBtn);
  if (saveUserBtn) {
    console.log('Adding click listener to saveUserBtn');
    saveUserBtn.addEventListener('click', addUser);
  } else {
    console.error('saveUserBtn not found!');
  }
  
  // Редактирование пользователя
  const editButtons = document.querySelectorAll('.edit-user');
  editButtons.forEach(button => {
    button.addEventListener('click', () => {
      const userId = button.dataset.userId;
      loadUserForEdit(userId);
    });
  });
  
  // Обновление пользователя
  const updateUserBtn = document.getElementById('updateUserBtn');
  if (updateUserBtn) {
    updateUserBtn.addEventListener('click', updateUser);
  }
  
  // Удаление пользователя
  const deleteButtons = document.querySelectorAll('.delete-user');
  deleteButtons.forEach(button => {
    button.addEventListener('click', () => {
      const userId = button.dataset.userId;
      deleteUser(userId);
    });
  });
});


export const messages = {
  ru: {
    auth: {
      emailExists: 'Email уже зарегистрирован',
      registered: 'Пользователь успешно зарегистрирован',
      invalidCredentials: 'Неверный email или пароль',
      loginSuccess: 'Вход выполнен',
      registrationFailed: 'Ошибка регистрации',
      loginFailed: 'Ошибка входа',
      userNotFound: 'Пользователь не найден',
      fetchUserFailed: 'Не удалось получить пользователя',
      accessTokenRequired: 'Требуется токен доступа',
      invalidOrExpiredToken: 'Токен недействителен или истёк',
      notAuthenticated: 'Пользователь не авторизован',
      insufficientPermissions: 'Недостаточно прав'
    },
    common: {
      routeNotFound: 'Маршрут не найден',
      internalError: 'Внутренняя ошибка сервера'
    },
    users: {
      fetched: 'Список пользователей получен',
      created: 'Пользователь создан',
      createFailed: 'Не удалось создать пользователя',
      updated: 'Пользователь обновлён',
      updateFailed: 'Не удалось обновить пользователя',
      cannotDeleteSelf: 'Нельзя удалить свой аккаунт',
      deleted: 'Пользователь удалён',
      deleteFailed: 'Не удалось удалить пользователя'
    },
    orders: {
      notFound: 'Заказ не найден',
      created: 'Заказ создан',
      createFailed: 'Не удалось создать заказ',
      fetchFailed: 'Не удалось получить заказы',
      updated: 'Заказ обновлён',
      updateFailed: 'Не удалось обновить заказ',
      invalidStatus: 'Некорректный статус',
      statusUpdated: 'Статус заказа обновлён',
      updateStatusFailed: 'Не удалось обновить статус',
      deleted: 'Заказ удалён',
      deleteFailed: 'Не удалось удалить заказ',
      onlyOwn: 'Можно изменять только свои заказы'
    },
    reports: {
      failed: 'Не удалось сформировать отчёт',
      invalidType: 'Некорректный тип отчёта',
      notificationsFetchFailed: 'Не удалось получить уведомления',
      notificationMarkedRead: 'Уведомление отмечено прочитанным',
      notificationMarkFailed: 'Не удалось отметить уведомление'
    },
    services: {
      notFound: 'Услуга не найдена',
      created: 'Услуга создана',
      createFailed: 'Не удалось создать услугу',
      updated: 'Услуга обновлена',
      updateFailed: 'Не удалось обновить услугу',
      deleted: 'Услуга удалена',
      deleteFailed: 'Не удалось удалить услугу',
      fetchFailed: 'Не удалось получить услуги'
    },
    validation: {
      email: 'Введите корректный email',
      passwordMin: 'Пароль должен быть не короче 6 символов',
      passwordRequired: 'Введите пароль',
      firstNameRequired: 'Введите имя',
      lastNameRequired: 'Введите фамилию',
      roleInvalid: 'Некорректная роль',
      carTypeRequired: 'Укажите тип авто',
      serviceTypeInvalid: 'Некорректная услуга',
      priceInvalid: 'Укажите корректную цену',
      statusInvalid: 'Некорректный статус'
    }
  },
  uz: {
    auth: {
      emailExists: 'Email allaqachon ro‘yxatdan o‘tgan',
      registered: 'Foydalanuvchi muvaffaqiyatli ro‘yxatdan o‘tdi',
      invalidCredentials: 'Email yoki parol noto‘g‘ri',
      loginSuccess: 'Kirish bajarildi',
      registrationFailed: 'Ro‘yxatdan o‘tishda xatolik',
      loginFailed: 'Kirishda xatolik',
      userNotFound: 'Foydalanuvchi topilmadi',
      fetchUserFailed: 'Foydalanuvchini olishda xatolik',
      accessTokenRequired: 'Access token kerak',
      invalidOrExpiredToken: 'Token yaroqsiz yoki muddati o‘tgan',
      notAuthenticated: 'Foydalanuvchi autentifikatsiya qilinmagan',
      insufficientPermissions: 'Ruxsat yetarli emas'
    },
    common: {
      routeNotFound: 'Marshrut topilmadi',
      internalError: 'Server ichki xatosi'
    },
    users: {
      fetched: 'Foydalanuvchilar ro‘yxati olindi',
      created: 'Foydalanuvchi yaratildi',
      createFailed: 'Foydalanuvchini yaratib bo‘lmadi',
      updated: 'Foydalanuvchi yangilandi',
      updateFailed: 'Foydalanuvchini yangilab bo‘lmadi',
      cannotDeleteSelf: 'O‘z accountingizni o‘chira olmaysiz',
      deleted: 'Foydalanuvchi o‘chirildi',
      deleteFailed: 'Foydalanuvchini o‘chirib bo‘lmadi'
    },
    orders: {
      notFound: 'Buyurtma topilmadi',
      created: 'Buyurtma yaratildi',
      createFailed: 'Buyurtmani yaratib bo‘lmadi',
      fetchFailed: 'Buyurtmalarni olib bo‘lmadi',
      updated: 'Buyurtma yangilandi',
      updateFailed: 'Buyurtmani yangilab bo‘lmadi',
      invalidStatus: 'Noto‘g‘ri holat',
      statusUpdated: 'Buyurtma holati yangilandi',
      updateStatusFailed: 'Holatni yangilab bo‘lmadi',
      deleted: 'Buyurtma o‘chirildi',
      deleteFailed: 'Buyurtmani o‘chirib bo‘lmadi',
      onlyOwn: 'Faqat o‘zingizning buyurtmangizni o‘zgartira olasiz'
    },
    reports: {
      failed: 'Hisobotni yaratib bo‘lmadi',
      invalidType: 'Noto‘g‘ri hisobot turi',
      notificationsFetchFailed: 'Bildirishnomalarni olib bo‘lmadi',
      notificationMarkedRead: 'Bildirishnoma o‘qilgan deb belgilandi',
      notificationMarkFailed: 'Bildirishnomani belgilab bo‘lmadi'
    },
    services: {
      notFound: 'Xizmat topilmadi',
      created: 'Xizmat yaratildi',
      createFailed: 'Xizmatni yaratib bo‘lmadi',
      updated: 'Xizmat yangilandi',
      updateFailed: 'Xizmatni yangilab bo‘lmadi',
      deleted: 'Xizmat o‘chirildi',
      deleteFailed: 'Xizmatni o‘chirib bo‘lmadi',
      fetchFailed: 'Xizmatlarni olib bo‘lmadi'
    },
    validation: {
      email: 'To‘g‘ri email kiriting',
      passwordMin: 'Parol kamida 6 ta belgidan iborat bo‘lsin',
      passwordRequired: 'Parolni kiriting',
      firstNameRequired: 'Ismni kiriting',
      lastNameRequired: 'Familiyani kiriting',
      roleInvalid: 'Noto‘g‘ri rol',
      carTypeRequired: 'Avto turini kiriting',
      serviceTypeInvalid: 'Noto‘g‘ri xizmat turi',
      priceInvalid: 'To‘g‘ri narx kiriting',
      statusInvalid: 'Noto‘g‘ri holat'
    }
  }
};

export function getLang(raw) {
  return raw === 'uz' ? 'uz' : 'ru';
}

export function t(lang, key) {
  const safeLang = getLang(lang);
  const parts = String(key).split('.');
  let obj = messages[safeLang];
  for (const p of parts) obj = obj?.[p];
  return obj || key;
}


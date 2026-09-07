export type ServiceItem = {
  id: string;
  title: string;
  kind: 'fix-data' | 'queue' | 'flow';
};

export type FixDataItem = {
  id: string;
  title: string;
  subtitle: string;
};

export type ServiceResultCopy = {
  title: string;
  body: string;
};

export const SERVICES: ServiceItem[] = [
  { id: 'fix-data', title: 'Виправити дані онлайн', kind: 'fix-data' },
  {
    id: 'queue',
    title: 'Електронна черга в ТЦК та СП',
    kind: 'queue',
  },
  { id: 'deferment', title: 'Запит на відстрочку', kind: 'flow' },
  { id: 'vlk', title: 'Направлення на ВЛК', kind: 'flow' },
  { id: 'extended', title: 'Розширені дані з реєстру', kind: 'flow' },
  { id: 'register', title: 'Стати на облік', kind: 'flow' },
  { id: 'contacts', title: 'Уточнити контактні дані', kind: 'flow' },
  { id: 'fines', title: 'Штрафи', kind: 'flow' },
];

export const FIX_DATA_ITEMS: FixDataItem[] = [
  {
    id: 'work',
    title: 'Неактуальне місце роботи',
    subtitle: 'Потрібно оновити інформацію, щоб оформити бронювання',
  },
  {
    id: 'disability',
    title: 'Відомості про інвалідність',
    subtitle: 'Даних про інвалідність немає чи вони помилкові',
  },
  {
    id: 'personal',
    title: 'Помилка в персональних даних',
    subtitle: 'Потрібно внести їх правильно',
  },
  {
    id: 'deregister',
    title: 'Я вже не маю бути на обліку',
    subtitle: 'Маю на це підстави',
  },
  {
    id: 'reservation',
    title: 'Помилка у даних бронювання',
    subtitle:
      'Якщо неправильно відображаються дані з наказу про бронювання',
  },
  {
    id: 'military',
    title: 'Я вже військовий',
    subtitle: 'Але застосунок відображає некоректну інформацію',
  },
  {
    id: 'photo',
    title: 'Актуалізувати фото',
    subtitle: 'Натисніть – і ми підтягнемо ваше фото з реєстру у документ',
  },
];

const SERVICE_RESULTS: Record<string, ServiceResultCopy> = {
  deferment: {
    title: 'У вас вже є\nвідстрочка',
    body: 'Отримати нову можна, коли поточна\nзакінчиться.',
  },
  fines: {
    title: 'Підтягуємо дані',
    body: 'Перевіряємо, чи немає порушень або штрафів.',
  },
  register: {
    title: 'Сервіс вам недоступний',
    body: 'Скористатися можуть лише чоловіки віком 18-59 років, які вперше стають на облік, та юнаки, яким цього року виповнюється 17 років.',
  },
  default: {
    title: 'Сервіс вам недоступний',
    body: 'Ця дія зараз недоступна. Спробуйте пізніше або оберіть інший сервіс.',
  },
};

export function getServiceResult(serviceId: string): ServiceResultCopy {
  if (serviceId.startsWith('fix-data-')) {
    return SERVICE_RESULTS.default;
  }

  return SERVICE_RESULTS[serviceId] ?? SERVICE_RESULTS.default;
}

export function usesCardLoading(serviceId: string): boolean {
  return false;
}

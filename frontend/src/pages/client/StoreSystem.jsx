import { useMemo, useState } from "react";

const storeData = [
  {
    id: 1,
    name: "SweetShop Quận 1",
    city: "TP. Hồ Chí Minh",
    address:
      "10 Đ. Trịnh Văn Cấn, P. Cầu Kho, Quận 1, TP. Hồ Chí Minh",
    phone: "0901 234 567",
    latitude: 10.762721,
    longitude: 106.687023,
  },
  {
    id: 2,
    name: "SweetShop Quận 3",
    city: "TP. Hồ Chí Minh",
    address:
      "142 Võ Văn Tần, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh",
    phone: "0902 345 678",
    latitude: 10.774488,
    longitude: 106.686003,
  },
  {
    id: 3,
    name: "SweetShop Bình Thạnh",
    city: "TP. Hồ Chí Minh",
    address:
      "85 Xô Viết Nghệ Tĩnh, Phường 17, Bình Thạnh, TP. Hồ Chí Minh",
    phone: "0903 456 789",
    latitude: 10.794948,
    longitude: 106.710099,
  },
  {
    id: 4,
    name: "SweetShop Gò Vấp",
    city: "TP. Hồ Chí Minh",
    address:
      "220 Nguyễn Oanh, Phường 17, Gò Vấp, TP. Hồ Chí Minh",
    phone: "0904 567 890",
    latitude: 10.838878,
    longitude: 106.675775,
  },
  {
    id: 5,
    name: "SweetShop Thủ Đức",
    city: "TP. Hồ Chí Minh",
    address:
      "45 Võ Văn Ngân, Phường Linh Chiểu, TP. Thủ Đức",
    phone: "0905 678 901",
    latitude: 10.850633,
    longitude: 106.771928,
  },
  {
    id: 6,
    name: "SweetShop Biên Hòa",
    city: "Đồng Nai",
    address:
      "120 Phạm Văn Thuận, P. Tân Tiến, Biên Hòa, Đồng Nai",
    phone: "0906 789 012",
    latitude: 10.957413,
    longitude: 106.842687,
  },
];

export default function StoreSystem() {
  const [selectedCity, setSelectedCity] =
    useState("ALL");

  const [keyword, setKeyword] = useState("");

  const [selectedStore, setSelectedStore] =
    useState(storeData[0]);

  const cities = useMemo(() => {
    return [
      ...new Set(
        storeData.map((store) => store.city),
      ),
    ];
  }, []);

  const filteredStores = useMemo(() => {
    const normalizedKeyword =
      keyword.trim().toLowerCase();

    return storeData.filter((store) => {
      const matchesCity =
        selectedCity === "ALL" ||
        store.city === selectedCity;

      const matchesKeyword =
        !normalizedKeyword ||
        store.name
          .toLowerCase()
          .includes(normalizedKeyword) ||
        store.address
          .toLowerCase()
          .includes(normalizedKeyword) ||
        store.phone.includes(normalizedKeyword);

      return matchesCity && matchesKeyword;
    });
  }, [selectedCity, keyword]);

  const mapUrl = selectedStore
    ? `https://www.google.com/maps?q=${selectedStore.latitude},${selectedStore.longitude}&z=16&output=embed`
    : "";

  const getDirectionUrl = (store) => {
    return `https://www.google.com/maps/dir/?api=1&destination=${store.latitude},${store.longitude}`;
  };

  return (
    <main className="store-system-page">
      <section className="store-system-hero">
        <div className="container">
          <span>SweetShop Online</span>

          <h1>Hệ thống cửa hàng</h1>

          <p>
            Tìm cửa hàng SweetShop gần bạn và xem
            chỉ đường nhanh chóng trên bản đồ.
          </p>
        </div>
      </section>

      <section className="container store-system-section">
        <div className="store-system-heading">
          <div>
            <h2>Tìm cửa hàng gần bạn</h2>

            <p>
              Chọn khu vực hoặc nhập tên cửa hàng,
              địa chỉ và số điện thoại.
            </p>
          </div>

          <div className="store-total">
            <strong>{filteredStores.length}</strong>
            <span>Cửa hàng</span>
          </div>
        </div>

        <div className="store-system-layout">
          <aside className="store-sidebar">
            <div className="store-filter-box">
              <div className="store-filter-group">
                <label htmlFor="storeCity">
                  Tỉnh / Thành
                </label>

                <select
                  id="storeCity"
                  value={selectedCity}
                  onChange={(event) => {
                    setSelectedCity(
                      event.target.value,
                    );
                  }}
                >
                  <option value="ALL">
                    Tất cả khu vực
                  </option>

                  {cities.map((city) => (
                    <option
                      key={city}
                      value={city}
                    >
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div className="store-filter-group">
                <label htmlFor="storeKeyword">
                  Tìm cửa hàng
                </label>

                <input
                  id="storeKeyword"
                  type="text"
                  value={keyword}
                  onChange={(event) =>
                    setKeyword(event.target.value)
                  }
                  placeholder="Nhập tên hoặc địa chỉ..."
                />
              </div>
            </div>

            <div className="store-list">
              {filteredStores.length === 0 ? (
                <div className="store-empty">
                  Không tìm thấy cửa hàng phù hợp.
                </div>
              ) : (
                filteredStores.map((store) => {
                  const isSelected =
                    selectedStore?.id === store.id;

                  return (
                    <article
                      key={store.id}
                      className={`store-card ${
                        isSelected
                          ? "selected"
                          : ""
                      }`}
                      onClick={() =>
                        setSelectedStore(store)
                      }
                    >
                      <div className="store-card-header">
                        <div>
                          <span className="store-number">
                            {String(
                              store.id,
                            ).padStart(2, "0")}
                          </span>

                          <h3>{store.name}</h3>
                        </div>

                        {isSelected && (
                          <span className="store-selected-badge">
                            Đang chọn
                          </span>
                        )}
                      </div>

                      <div className="store-detail-row">
                        <span>📍</span>
                        <p>{store.address}</p>
                      </div>

                      <div className="store-detail-row">
                        <span>☎</span>
                        <a
                          href={`tel:${store.phone}`}
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                        >
                          {store.phone}
                        </a>
                      </div>

                      <a
                        className="store-direction-button"
                        href={getDirectionUrl(store)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(event) =>
                          event.stopPropagation()
                        }
                      >
                        ➤ Chỉ đường
                      </a>
                    </article>
                  );
                })
              )}
            </div>
          </aside>

          <section className="store-map-panel">
            {selectedStore ? (
              <>
                <div className="store-map-header">
                  <div>
                    <span>Cửa hàng đang chọn</span>
                    <h3>{selectedStore.name}</h3>
                    <p>{selectedStore.address}</p>
                  </div>

                  <a
                    href={getDirectionUrl(
                      selectedStore,
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Mở Google Maps
                  </a>
                </div>

                <div className="store-map-wrapper">
                  <iframe
                    key={selectedStore.id}
                    title={`Bản đồ ${selectedStore.name}`}
                    src={mapUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </>
            ) : (
              <div className="store-map-empty">
                Chọn một cửa hàng để xem bản đồ.
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}


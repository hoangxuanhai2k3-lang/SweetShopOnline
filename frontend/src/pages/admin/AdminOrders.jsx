import { useEffect, useMemo, useState } from "react";

import orderService from "../../services/orderService";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] =
    useState(null);

  const [filterStatus, setFilterStatus] =
    useState("ALL");

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] =
    useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await orderService.getAllOrders();

      setOrders(data);
    } catch (err) {
      console.error(
        "Lỗi tải danh sách đơn hàng:",
        err,
      );

      setError(
        err.response?.data?.message ||
          "Không thể tải danh sách đơn hàng.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    if (filterStatus === "ALL") {
      return orders;
    }

    return orders.filter(
      (order) => order.status === filterStatus,
    );
  }, [orders, filterStatus]);

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString(
      "vi-VN",
    );
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "";
    }

    return new Date(dateValue).toLocaleString(
      "vi-VN",
    );
  };

  const getStatusText = (status) => {
    switch (status) {
      case "PENDING":
        return "Chờ xác nhận";

      case "CONFIRMED":
        return "Đã xác nhận";

      case "SHIPPING":
        return "Đang giao hàng";

      case "COMPLETED":
        return "Đã hoàn thành";

      case "CANCELLED":
        return "Đã hủy";

      default:
        return status;
    }
  };

  const getNextStatuses = (status) => {
    switch (status) {
      case "PENDING":
        return [
          {
            value: "CONFIRMED",
            label: "Xác nhận đơn",
          },
          {
            value: "CANCELLED",
            label: "Hủy đơn",
          },
        ];

      case "CONFIRMED":
        return [
          {
            value: "SHIPPING",
            label: "Chuyển sang giao hàng",
          },
          {
            value: "CANCELLED",
            label: "Hủy đơn",
          },
        ];

      case "SHIPPING":
        return [
          {
            value: "COMPLETED",
            label: "Hoàn thành đơn",
          },
        ];

      default:
        return [];
    }
  };

  const handleUpdateStatus = async (
    order,
    newStatus,
  ) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn chuyển đơn #${order.orderId} sang trạng thái "${getStatusText(
        newStatus,
      )}" không?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingId(order.orderId);
      setError("");
      setMessage("");

      const updatedOrder =
        await orderService.updateOrderStatus(
          order.orderId,
          newStatus,
        );

      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item.orderId === updatedOrder.orderId
            ? updatedOrder
            : item,
        ),
      );

      if (
        selectedOrder?.orderId ===
        updatedOrder.orderId
      ) {
        setSelectedOrder(updatedOrder);
      }

      setMessage(
        `Đã cập nhật đơn #${order.orderId} thành "${getStatusText(
          newStatus,
        )}".`,
      );
    } catch (err) {
      console.error(
        "Lỗi cập nhật trạng thái:",
        err,
      );

      setError(
        err.response?.data?.message ||
          "Không thể cập nhật trạng thái đơn hàng.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const totalQuantity = (order) => {
    return (
      order.items?.reduce(
        (total, item) =>
          total + Number(item.quantity || 0),
        0,
      ) || 0
    );
  };

  return (
    <main className="admin-orders-page">
      <div className="admin-page-heading">
        <div>
          <h1>Quản lý đơn hàng</h1>

          <p>
            Xem và cập nhật trạng thái đơn hàng
            của khách hàng.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={loadOrders}
          disabled={loading}
        >
          Làm mới
        </button>
      </div>

      {message && (
        <div className="admin-message success">
          {message}
        </div>
      )}

      {error && (
        <div className="admin-message error">
          {error}
        </div>
      )}

      <section className="admin-order-statistics">
        <div className="admin-stat-card">
          <span>Tổng đơn hàng</span>
          <strong>{orders.length}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Chờ xác nhận</span>
          <strong>
            {
              orders.filter(
                (order) =>
                  order.status === "PENDING",
              ).length
            }
          </strong>
        </div>

        <div className="admin-stat-card">
          <span>Đang giao</span>
          <strong>
            {
              orders.filter(
                (order) =>
                  order.status === "SHIPPING",
              ).length
            }
          </strong>
        </div>

        <div className="admin-stat-card">
          <span>Hoàn thành</span>
          <strong>
            {
              orders.filter(
                (order) =>
                  order.status === "COMPLETED",
              ).length
            }
          </strong>
        </div>
      </section>

      <div className="admin-order-toolbar">
        <label htmlFor="orderStatusFilter">
          Lọc trạng thái
        </label>

        <select
          id="orderStatusFilter"
          value={filterStatus}
          onChange={(event) =>
            setFilterStatus(event.target.value)
          }
        >
          <option value="ALL">
            Tất cả đơn hàng
          </option>

          <option value="PENDING">
            Chờ xác nhận
          </option>

          <option value="CONFIRMED">
            Đã xác nhận
          </option>

          <option value="SHIPPING">
            Đang giao hàng
          </option>

          <option value="COMPLETED">
            Đã hoàn thành
          </option>

          <option value="CANCELLED">
            Đã hủy
          </option>
        </select>
      </div>

      {loading ? (
        <p className="admin-loading">
          Đang tải danh sách đơn hàng...
        </p>
      ) : filteredOrders.length === 0 ? (
        <div className="admin-empty-orders">
          Không có đơn hàng phù hợp.
        </div>
      ) : (
        <div className="admin-orders-table-wrapper">
          <table className="admin-orders-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Ngày đặt</th>
                <th>Số lượng</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => {
                const nextStatuses =
                  getNextStatuses(order.status);

                return (
                  <tr key={order.orderId}>
                    <td>
                      <strong>
                        #{order.orderId}
                      </strong>
                    </td>

                    <td>
                      <div className="admin-customer-info">
                        <strong>
                          {order.customerName}
                        </strong>

                        <span>{order.phone}</span>
                      </div>
                    </td>

                    <td>
                      {formatDate(
                        order.createdAt,
                      )}
                    </td>

                    <td>
                      {totalQuantity(order)}
                    </td>

                    <td className="admin-order-price">
                      {formatPrice(
                        order.totalAmount,
                      )}{" "}
                      đ
                    </td>

                    <td>
                      <span
                        className={`admin-order-status ${order.status.toLowerCase()}`}
                      >
                        {getStatusText(
                          order.status,
                        )}
                      </span>
                    </td>

                    <td>
                      <div className="admin-order-actions">
                        <button
                          type="button"
                          className="admin-view-order"
                          onClick={() =>
                            setSelectedOrder(order)
                          }
                        >
                          Chi tiết
                        </button>

                        {nextStatuses.length > 0 && (
                          <select
                            value=""
                            disabled={
                              updatingId ===
                              order.orderId
                            }
                            onChange={(event) => {
                              const newStatus =
                                event.target.value;

                              if (newStatus) {
                                handleUpdateStatus(
                                  order,
                                  newStatus,
                                );
                              }
                            }}
                          >
                            <option value="">
                              Cập nhật
                            </option>

                            {nextStatuses.map(
                              (statusOption) => (
                                <option
                                  key={
                                    statusOption.value
                                  }
                                  value={
                                    statusOption.value
                                  }
                                >
                                  {
                                    statusOption.label
                                  }
                                </option>
                              ),
                            )}
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <div
          className="admin-order-modal-overlay"
          onClick={() =>
            setSelectedOrder(null)
          }
        >
          <section
            className="admin-order-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="admin-order-modal-header">
              <div>
                <h2>
                  Chi tiết đơn #
                  {selectedOrder.orderId}
                </h2>

                <p>
                  {formatDate(
                    selectedOrder.createdAt,
                  )}
                </p>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() =>
                  setSelectedOrder(null)
                }
              >
                ×
              </button>
            </div>

            <div className="admin-order-customer">
              <div>
                <span>Người nhận</span>
                <strong>
                  {selectedOrder.customerName}
                </strong>
              </div>

              <div>
                <span>Số điện thoại</span>
                <strong>
                  {selectedOrder.phone}
                </strong>
              </div>

              <div className="full">
                <span>Địa chỉ</span>
                <strong>
                  {selectedOrder.address}
                </strong>
              </div>

              <div>
                <span>Trạng thái</span>
                <strong>
                  {getStatusText(
                    selectedOrder.status,
                  )}
                </strong>
              </div>
            </div>

            <div className="admin-order-products">
              <h3>Sản phẩm trong đơn</h3>

              {selectedOrder.items?.map(
                (item) => (
                  <div
                    key={item.orderDetailId}
                    className="admin-order-product-row"
                  >
                    <div>
                      <strong>
                        {item.productName}
                      </strong>

                      <p>
                        {item.quantity} ×{" "}
                        {formatPrice(
                          item.price,
                        )}{" "}
                        đ
                      </p>
                    </div>

                    <strong>
                      {formatPrice(
                        item.subtotal,
                      )}{" "}
                      đ
                    </strong>
                  </div>
                ),
              )}
            </div>

            <div className="admin-order-modal-total">
              <span>Tổng thanh toán</span>

              <strong>
                {formatPrice(
                  selectedOrder.totalAmount,
                )}{" "}
                đ
              </strong>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
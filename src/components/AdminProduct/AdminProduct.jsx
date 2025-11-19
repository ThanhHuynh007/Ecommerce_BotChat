import React, { useEffect, useState, useMemo, useRef } from "react";
import { WrapperHeader, WrapperUploadFile, ImageFormItem } from "./style";
import { Button, message, Select, Space } from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import TableComponent from "../TableComponent/TableComponent";
import InputComponent from "../InputComponent/InputComponent";
import { getBase64 } from "../../utils";
import { StyledForm } from "./style";
import * as ProductService from "../../services/ProductService";
import { useQuery } from "@tanstack/react-query";
import Loading from "../LoadingComponent/Loading";
import DrawerComponent from "../DrawerComponent/DrawerComponent";
// THAY ĐỔI: Thêm lodash.debounce để giới hạn gọi API
import debounce from "lodash.debounce";
import { useMutationHooks } from "./../../hooks/useMutationHook";
import { useSelector } from "react-redux";
import ModalComponent from "../ModalComponent/ModalComponent";

const AdminProduct = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOpenDrawer, setIsOpenDrawer] = useState(false);
  const [isPendingUpdate, setIsPendingUpdate] = useState(false);
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
  const [rowSelected, setRowSelected] = useState("");
  const [createForm] = StyledForm.useForm();
  const [detailsForm] = StyledForm.useForm();
  const [typeOptions, setTypeOptions] = useState([]);
  const [isAddingType, setIsAddingType] = useState(false);
  const user = useSelector((state) => state?.user);
  const searchInput = useRef(null);

  const [stateProduct, setStateProduct] = useState({
    name: "",
    price: "",
    description: "",
    rating: "",
    image: "",
    type: "",
    countInStock: "",
    newType: "",
    discount: "",
  });
  const [stateProductDetails, setStateProductDetails] = useState({
    name: "",
    price: "",
    description: "",
    rating: "",
    image: "",
    type: "",
    countInStock: "",
    discount: "",
  });
  const [fileList, setFileList] = useState([]);
  const [detailsFileList, setDetailsFileList] = useState([]);

  const mutation = useMutationHooks((data) => {
    const {
      name,
      price,
      description,
      rating,
      image,
      type,
      countInStock,
      discount,
    } = data;
    const res = ProductService.createProduct({
      name,
      price,
      description,
      rating,
      image,
      type,
      countInStock,
      discount,
    });
    return res;
  });

  const mutationUpdate = useMutationHooks((data) => {
    const { id, token, ...rests } = data;
    const res = ProductService.updateProduct(id, token, { ...rests });
    return res;
  });

  const mutationDeleted = useMutationHooks((data) => {
    const { id, token } = data;
    const res = ProductService.deleteProduct(id, token);
    return res;
  });

  const mutationDeletedMany = useMutationHooks((data) => {
    const { token, ...ids } = data;
    const res = ProductService.deleteManyProduct(ids, token);
    return res;
  });

  const { isPending, isSuccess, isError, data, error } = mutation;
  const {
    data: dataUpdated,
    isPending: isPendingUpdated,
    isSuccess: isSuccessUpdated,
    isError: isErrorUpdated,
  } = mutationUpdate;
  const {
    data: dataDeleted,
    isPending: isPendingDeleted,
    isSuccess: isSuccessDeleted,
    isError: isErrorDeleted,
  } = mutationDeleted;
  const {
    data: dataDeletedMany,
    isPending: isPendingDeletedMany,
    isSuccess: isSuccessDeletedMany,
    isError: isErrorDeletedMany,
  } = mutationDeletedMany;

  const fetchAllTypeProduct = async () => {
    const res = await ProductService.getAllTypeProduct();
    return res;
  };

  // THAY ĐỔI: Cập nhật getAllProducts để hỗ trợ phân trang
  const getAllProducts = async ({ page = 1, pageSize = 50 } = {}) => {
    const res = await ProductService.getAllProduct({ page, limit: pageSize });
    return res?.data || res;
  };
  const queryProduct = useQuery({
    queryKey: ["products"],
    queryFn: () => getAllProducts({ page: 1, pageSize: 100 }),
  });

  const typeProduct = useQuery({
    queryKey: ["type-product"],
    queryFn: fetchAllTypeProduct,
  });

  const ADD_TYPE_VALUE = "__add_type";

  const appendAddOption = (options = []) => {
    const seen = new Set();
    const filtered = [];
    options.forEach((opt) => {
      const value = opt?.value;
      if (!value || value === ADD_TYPE_VALUE) return;
      if (seen.has(value)) return;
      seen.add(value);
      filtered.push({
        value,
        label: opt?.label || value,
      });
    });
    return [
      ...filtered,
      { value: ADD_TYPE_VALUE, label: "+ Thêm danh mục mới" },
    ];
  };

  useEffect(() => {
    const rawTypes = typeProduct?.data?.data || [];
    const uniqueTypes = [...new Set(rawTypes.filter(Boolean))];
    const mapped = uniqueTypes.map((type) => ({
      value: type,
      label: type,
    }));
    setTypeOptions(appendAddOption(mapped));
  }, [typeProduct?.data?.data]);

  const { isPending: isPendingProduct, data: products } = queryProduct;

  // THAY ĐỔI: Thêm debounce cho fetchGetDetailsProduct
  const fetchGetDetailsProduct = debounce(async (id) => {
    const res = await ProductService.getDetailsProduct(id);
    if (res?.data) {
      setStateProductDetails({
        name: res?.data?.name,
        price: res?.data?.price,
        description: res?.data?.description || "",
        rating: res?.data?.rating,
        image: res?.data?.image,
        type: res?.data?.type,
        countInStock: res?.data?.countInStock,
        discount: res?.data?.discount,
      });
      setDetailsFileList(
        res?.data?.image ? [{ url: res?.data?.image, status: "done" }] : []
      );
      detailsForm.setFieldsValue({
        name: res?.data?.name,
        price: res?.data?.price,
        description: res?.data?.description || "",
        rating: res?.data?.rating,
        image: res?.data?.image,
        type: res?.data?.type,
        countInStock: res?.data?.countInStock,
        discount: res?.data?.discount,
      });
    }
    setIsPendingUpdate(false);
  }, 500);

  useEffect(() => {
    if (rowSelected && isOpenDrawer) {
      fetchGetDetailsProduct(rowSelected);
      setIsPendingUpdate(true);
    }
  }, [rowSelected, isOpenDrawer]);

  useEffect(() => {
    if (isSuccess && data?.status === "OK") {
      message.success("Tạo sản phẩm thành công!");
      handleCancel();
      queryProduct.refetch();
    } else if (isError) {
      message.error(`Tạo sản phẩm thất bại! ${error?.message || ""}`);
    }
  }, [isSuccess]);

  useEffect(() => {
    if (isSuccessDeleted && dataDeleted?.status === "OK") {
      message.success("Xóa sản phẩm thành công!");
      handleCancelDelete();
    } else if (isErrorDeleted) {
      message.error(`Xóa sản phẩm thất bại! ${error?.message || ""}`);
    }
  }, [isSuccessDeleted]);

  useEffect(() => {
    if (isSuccessDeletedMany && dataDeletedMany?.status === "OK") {
      message.success("Xóa sản phẩm thành công!");
    } else if (isErrorDeletedMany) {
      message.error(`Xóa sản phẩm thất bại! ${error?.message || ""}`);
    }
  }, [isSuccessDeletedMany]);

  useEffect(() => {
    if (isSuccessUpdated && dataUpdated?.status === "OK") {
      message.success("Cập nhật sản phẩm thành công!");
      handleCloseDrawer();
      queryProduct.refetch();
      // setRowSelected('');
    } else if (isErrorUpdated) {
      message.error(`Cập nhật sản phẩm thất bại! ${error?.message || ""}`);
    }
  }, [isSuccessUpdated]);

  const handleCancel = () => {
    setIsModalOpen(false);
    setStateProduct({
      name: "",
      price: "",
      description: "",
      rating: "",
      image: "",
      type: "",
      countInStock: "",
      discount: "",
    });
    setFileList([]);
    createForm.resetFields();
  };

  const handleCancelDelete = () => {
    setIsModalOpenDelete(false);
  };

  const handleDeleteManyProduct = (ids) => {
    mutationDeletedMany.mutate(
      { ids: ids, token: user?.access_token },
      {
        onSettled: () => {
          queryProduct.refetch();
        },
      }
    );
  };

  const handleDeleteProduct = () => {
    mutationDeleted.mutate(
      { id: rowSelected, token: user?.access_token },
      {
        onSettled: () => {
          queryProduct.refetch();
        },
      }
    );
  };

  const handleCloseDrawer = () => {
    setIsOpenDrawer(false);
    setStateProductDetails({
      name: "",
      price: "",
      description: "",
      rating: "",
      image: "",
      type: "",
      countInStock: "",
      discount: "",
    });
    setDetailsFileList([]);
    detailsForm.resetFields();
  };

  const onFinish = () => {
    const resolvedType =
      stateProduct.type === ADD_TYPE_VALUE
        ? stateProduct.newType.trim()
        : stateProduct.type;
    const params = {
      name: stateProduct.name,
      price: stateProduct.price,
      description: stateProduct.description,
      rating: stateProduct.rating,
      image: stateProduct.image,
      type: resolvedType,
      countInStock: stateProduct.countInStock,
      discount: stateProduct.discount,
    };
    if (!params.type) {
      message.error("Vui lòng chọn hoặc thêm danh mục sản phẩm");
      return;
    }
    mutation.mutate(params, {
      onSettled: () => {
        queryProduct.refetch();
      },
    });
  };

  const handleOnChange = (e) => {
    setStateProduct({
      ...stateProduct,
      [e.target.name]: e.target.value,
    });
  };

  const handleOnChangeDetails = (e) => {
    setStateProductDetails({
      ...stateProductDetails,
      [e.target.name]: e.target.value,
    });
  };

  const handleOnchangeAvatar = async ({ fileList: newFileList }) => {
    setFileList(newFileList);
    const file = newFileList[0];
    if (file && !file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setStateProduct({
      ...stateProduct,
      image: file?.preview || "",
    });
  };

  const handleOnchangeAvatarDetails = async ({ fileList: newFileList }) => {
    setDetailsFileList(newFileList);
    const file = newFileList[0];
    if (file && !file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setStateProductDetails({
      ...stateProductDetails,
      image: file?.preview || "",
    });
  };

  const handleDetailsProduct = () => {
    setIsOpenDrawer(true);
  };

  const renderAction = () => {
    return (
      <div style={{ display: "flex", gap: "10px" }}>
        <EditOutlined
          style={{ color: "orange", fontSize: "25px", cursor: "pointer" }}
          onClick={handleDetailsProduct}
        />
        <DeleteOutlined
          style={{ color: "red", fontSize: "25px", cursor: "pointer" }}
          onClick={() => setIsModalOpenDelete(true)}
        />
      </div>
    );
  };

  const handleSearch = (confirm) => {
    confirm();
  };

  const handleReset = (clearFilters) => {
    clearFilters();
  };

  const getColumnSearchProps = (dataIndex) => ({
    filterDropdown: ({
      setSelectedKeys,
      selectedKeys,
      confirm,
      clearFilters,
    }) => (
      <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
        <InputComponent
          ref={searchInput}
          placeholder={`Search ${dataIndex}`}
          value={selectedKeys[0] || ""}
          onChange={(e) =>
            setSelectedKeys(e.target.value ? [e.target.value] : [])
          }
          onPressEnter={() => handleSearch(confirm)}
          style={{ marginBottom: 8, display: "block" }}
        />
        <Space>
          <Button
            type="primary"
            onClick={() => handleSearch(confirm)}
            icon={<SearchOutlined />}
            size="small"
            style={{ width: 90 }}
          >
            Search
          </Button>
          <Button
            onClick={() => clearFilters && handleReset(clearFilters)}
            size="small"
            style={{ width: 90 }}
          >
            Reset
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered) => (
      <SearchOutlined style={{ color: filtered ? "#1890ff" : undefined }} />
    ),
    onFilter: (value, record) =>
      record[dataIndex]
        ?.toString()
        .toLowerCase()
        .includes(value.toLowerCase()) || false,
    filterDropdownProps: {
      onOpenChange: (visible) => {
        if (visible) {
          setTimeout(() => searchInput.current?.select(), 100);
        }
      },
    },
  });

  const extractProductList = (payload) => {
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    const candidateKeys = [
      "data",
      "items",
      "products",
      "result",
      "records",
      "list",
    ];
    for (const key of candidateKeys) {
      if (Array.isArray(payload?.[key])) {
        return payload[key];
      }
    }
    if (payload?.data && typeof payload.data === "object") {
      return extractProductList(payload.data);
    }
    return [];
  };

  const dataTable = useMemo(() => {
    const list = extractProductList(products);
    return list.map((product) => ({
      ...product,
      key: product?._id || product?.id,
    }));
  }, [products]);

  const totalInventory = useMemo(
    () =>
      dataTable.reduce(
        (sum, product) => sum + Number(product?.countInStock || 0),
        0
      ),
    [dataTable]
  );

  const totalValue = useMemo(
    () =>
      dataTable.reduce(
        (sum, product) =>
          sum + Number(product?.countInStock || 0) * Number(product?.price || 0),
        0
      ),
    [dataTable]
  );

  const typeFilters = useMemo(
    () =>
      Array.from(new Set(dataTable.map((item) => item.type).filter(Boolean))).map(
        (type) => ({ text: type, value: type })
      ),
    [dataTable]
  );

  const columns = useMemo(
    () => [
      {
        title: "Ảnh",
        dataIndex: "image",
        width: 90,
        render: (src, record) => (
          <img
            src={src || "https://via.placeholder.com/60"}
            alt={record?.name}
            style={{
              width: 54,
              height: 54,
              borderRadius: 12,
              objectFit: "cover",
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
            }}
          />
        ),
      },
      {
        title: "Tên sản phẩm",
        dataIndex: "name",
        sorter: (a, b) => a.name.localeCompare(b.name),
        ...getColumnSearchProps("name"),
      },
      {
        title: "Loại",
        dataIndex: "type",
        filters: typeFilters,
        onFilter: (value, record) => record.type === value,
      },
      {
        title: "Giá",
        dataIndex: "price",
        render: (value) =>
          new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
          }).format(Number(value) || 0),
        sorter: (a, b) => a.price - b.price,
      },
      {
        title: "Số lượng",
        dataIndex: "countInStock",
        sorter: (a, b) => a.countInStock - b.countInStock,
      },
      {
        title: "Đánh giá",
        dataIndex: "rating",
        sorter: (a, b) => a.rating - b.rating,
      },
      {
        title: "Giảm giá",
        dataIndex: "discount",
        render: (value) => `${value || 0}%`,
        sorter: (a, b) => a.discount - b.discount,
      },
      {
        title: "Thao tác",
        dataIndex: "action",
        fixed: "right",
        render: renderAction,
      },
    ],
    [typeFilters]
  );

  const onUpdateProduct = () => {
    if (!rowSelected || !user?.access_token) {
      message.error("Vui lòng chọn sản phẩm và đảm bảo đã đăng nhập!");
      return;
    }
    mutationUpdate.mutate(
      {
        id: rowSelected,
        token: user?.access_token,
        ...stateProductDetails,
      },
      {
        onSettled: () => {
          queryProduct.refetch();
        },
        onError: (err) => {
          message.error(
            `Cập nhật sản phẩm thất bại! ${err.message || "Lỗi không xác định"}`
          );
        },
      }
    );
  };

  const handleChangeSelect = (value) => {
    if (value === ADD_TYPE_VALUE) {
      setIsAddingType(true);
      setStateProduct((prev) => ({
        ...prev,
        type: ADD_TYPE_VALUE,
      }));
      return;
    }
    setIsAddingType(false);
    setStateProduct((prev) => ({
      ...prev,
      type: value,
    }));
  };

  const handleSaveNewType = () => {
    const newType = stateProduct.newType.trim();
    if (!newType) {
      message.error("Vui lòng nhập tên danh mục mới");
      return;
    }
    const exists = typeOptions.some(
      (opt) => opt.value?.toLowerCase() === newType.toLowerCase()
    );
    if (exists) {
      message.warning("Danh mục này đã tồn tại, vui lòng chọn lại");
      return;
    }
    setTypeOptions((prev) =>
      appendAddOption([{ value: newType, label: newType }, ...prev])
    );
    setStateProduct((prev) => ({
      ...prev,
      type: newType,
      newType: "",
    }));
    setIsAddingType(false);
    message.success("Đã thêm danh mục mới");
  };

  const handleCancelNewType = () => {
    setIsAddingType(false);
    setStateProduct((prev) => ({
      ...prev,
      type: "",
      newType: "",
    }));
  };

  return (
    <div className="space-y-6 rounded-3xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-tikiBlue">
            Admin panel
          </p>
          <WrapperHeader className="!text-2xl !font-semibold text-slate-900">
            Quản lý sản phẩm
          </WrapperHeader>
          <p className="text-sm text-slate-500">
            Theo dõi tồn kho và cập nhật danh mục chỉ với vài thao tác.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-full bg-tikiBlue px-6 py-2 font-semibold"
        >
          Thêm sản phẩm
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs uppercase text-slate-500">Tổng sản phẩm</p>
          <p className="text-3xl font-bold text-slate-900">{dataTable.length}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs uppercase text-slate-500">Tổng tồn kho</p>
          <p className="text-3xl font-bold text-slate-900">
            {totalInventory.toLocaleString("vi-VN")}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-xs uppercase text-slate-500">Giá trị ước tính</p>
          <p className="text-3xl font-bold text-tikiOrange">
            {new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
              maximumFractionDigits: 0,
            }).format(totalValue)}
          </p>
        </div>
      </div>

      <div>
        <TableComponent
          rowKey="_id"
          handleDeleteMany={handleDeleteManyProduct}
          columns={columns}
          isPending={isPendingProduct}
          data={dataTable}
          onRow={(record) => ({
            onClick: () => setRowSelected(record._id),
          })}
        />
      </div>

      <ModalComponent
        forceRender
        title="Tạo sản phẩm"
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
      >
        <div className="space-y-6">
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p className="text-base font-semibold text-slate-900">
              Thêm sản phẩm mới
            </p>
            <p>
              Điền đầy đủ thông tin để sản phẩm hiển thị chuẩn Tiki (ảnh 1:1,
              mô tả rõ ràng, giá và tồn kho chính xác).
            </p>
          </div>
          <Loading isPending={isPending}>
          <StyledForm
            form={createForm}
            name="create"
            layout="vertical"
            initialValues={{ remember: true }}
            onFinish={onFinish}
            onSubmitCapture={(e) => e.preventDefault()}
            autoComplete="off"
            className="space-y-6"
          >
              <div className="grid gap-4 md:grid-cols-2">
                <StyledForm.Item
                  label="Tên sản phẩm"
                  name="name"
                  rules={[
                    { required: true, message: "Vui lòng nhập tên sản phẩm!" },
                  ]}
                >
                  <InputComponent
                    value={stateProduct.name}
                    onChange={handleOnChange}
                    name="name"
                    placeholder="VD: Tai nghe Bluetooth"
                  />
                </StyledForm.Item>
                <StyledForm.Item
                  label="Danh mục"
                  name="type"
                  rules={[
                    { required: true, message: "Vui lòng chọn danh mục!" },
                  ]}
                >
                  <Select
                    name="type"
                    value={stateProduct.type}
                    onChange={handleChangeSelect}
                    options={typeOptions}
                    placeholder="Chọn danh mục hoặc thêm mới"
                  />
                </StyledForm.Item>
              </div>
              {isAddingType && (
                <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-inner">
                  <p className="text-sm font-semibold text-slate-800">
                    Thêm danh mục mới
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <InputComponent
                      value={stateProduct.newType}
                      onChange={handleOnChange}
                      name="newType"
                      placeholder="Tên danh mục"
                      style={{
                        flex: 1,
                        minWidth: 220,
                        borderRadius: "999px",
                      }}
                    />
                    <Button
                      type="primary"
                      onClick={handleSaveNewType}
                      className="rounded-full bg-tikiBlue px-4 py-1 text-white"
                    >
                      Lưu danh mục
                    </Button>
                    <Button
                      onClick={handleCancelNewType}
                      className="rounded-full border border-slate-200 px-4 py-1 text-slate-600"
                    >
                      Huỷ
                    </Button>
                  </div>
                </div>
              )}
              <div className="grid gap-4 md:grid-cols-2">
                <StyledForm.Item
                  label="Giá"
                  name="price"
                  rules={[
                    { required: true, message: "Vui lòng nhập giá sản phẩm!" },
                  ]}
                >
                  <InputComponent
                    value={stateProduct.price}
                    onChange={handleOnChange}
                    name="price"
                    placeholder="Ví dụ: 1299000"
                  />
                </StyledForm.Item>
                <StyledForm.Item
                  label="Giảm giá (%)"
                  name="discount"
                  rules={[
                    { required: true, message: "Vui lòng nhập % giảm giá!" },
                  ]}
                >
                  <InputComponent
                    value={stateProduct.discount}
                    onChange={handleOnChange}
                    name="discount"
                    placeholder="Ví dụ: 10"
                  />
                </StyledForm.Item>
                <StyledForm.Item
                  label="Tồn kho"
                  name="countInStock"
                  rules={[
                    { required: true, message: "Vui lòng nhập số lượng tồn!" },
                  ]}
                >
                  <InputComponent
                    value={stateProduct.countInStock}
                    onChange={handleOnChange}
                    name="countInStock"
                    placeholder="Ví dụ: 120"
                  />
                </StyledForm.Item>
                <StyledForm.Item
                  label="Điểm đánh giá"
                  name="rating"
                  rules={[
                    { required: true, message: "Vui lòng nhập điểm đánh giá!" },
                  ]}
                >
                  <InputComponent
                    value={stateProduct.rating}
                    onChange={handleOnChange}
                    name="rating"
                    placeholder="Ví dụ: 4.5"
                  />
                </StyledForm.Item>
              </div>
              <StyledForm.Item
                label="Mô tả sản phẩm"
                name="description"
                rules={[
                  { required: true, message: "Vui lòng nhập mô tả sản phẩm!" },
                ]}
              >
                <InputComponent
                  value={stateProduct.description}
                  onChange={handleOnChange}
                  name="description"
                  placeholder="Nội dung mô tả rõ ràng, hấp dẫn..."
                />
              </StyledForm.Item>
              <div className="grid gap-4 md:grid-cols-2">
                <ImageFormItem>
                  <StyledForm.Item
                    label="Hình ảnh"
                    name="image"
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng chọn hình ảnh sản phẩm!",
                      },
                    ]}
                    getValueFromEvent={() => stateProduct?.image}
                  >
                    <WrapperUploadFile
                      id="avatar"
                      onChange={handleOnchangeAvatar}
                      fileList={fileList}
                      maxCount={1}
                    >
                      <Button>Chọn ảnh</Button>
                      {stateProduct?.image && (
                        <img
                          src={stateProduct?.image}
                          style={{
                            height: "72px",
                            width: "72px",
                            borderRadius: "16px",
                            objectFit: "cover",
                          }}
                          alt="preview"
                        />
                      )}
                    </WrapperUploadFile>
                  </StyledForm.Item>
                </ImageFormItem>
                <div className="rounded-2xl border border-slate-100 p-4 text-sm text-slate-500">
                  <p className="font-semibold text-slate-900">
                    Mẹo chọn ảnh đẹp
                  </p>
                  <ul className="list-disc pl-5">
                    <li>Dùng ảnh vuông 1:1, nền sáng</li>
                    <li>Độ phân giải tối thiểu 600x600</li>
                    <li>Không chứa watermark thương hiệu khác</li>
                  </ul>
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button onClick={handleCancel}>Huỷ</Button>
                <Button type="primary" htmlType="submit">
                  Lưu sản phẩm
                </Button>
              </div>
            </StyledForm>
          </Loading>
        </div>
      </ModalComponent>

      <DrawerComponent
        title="Chi tiết sản phẩm"
        isOpen={isOpenDrawer}
        onClose={() => setIsOpenDrawer(false)}
        width="90%"
      >
        <Loading isPending={isPendingUpdate || isPendingUpdated}>
          <StyledForm
            form={detailsForm}
            name="details"
            labelCol={{ span: 2 }}
            wrapperCol={{ span: 22 }}
            onFinish={onUpdateProduct}
             onSubmitCapture={(e) => e.preventDefault()}
            autoComplete="off"
          >
            <StyledForm.Item
              label="Name"
              name="name"
              rules={[
                { required: true, message: "Vui lòng nhập tên sản phẩm!" },
              ]}
            >
              <InputComponent
                value={stateProductDetails.name}
                onChange={handleOnChangeDetails}
                name="name"
              />
            </StyledForm.Item>
            <StyledForm.Item
              label="Type"
              name="type"
              rules={[
                { required: true, message: "Vui lòng nhập loại sản phẩm!" },
              ]}
            >
              <InputComponent
                value={stateProductDetails.type}
                onChange={handleOnChangeDetails}
                name="type"
              />
            </StyledForm.Item>
            <StyledForm.Item
              label="Count inStock"
              name="countInStock"
              rules={[
                { required: true, message: "Vui lòng nhập số lượng tồn kho!" },
              ]}
            >
              <InputComponent
                value={stateProductDetails.countInStock}
                onChange={handleOnChangeDetails}
                name="countInStock"
              />
            </StyledForm.Item>
            <StyledForm.Item
              label="Price"
              name="price"
              rules={[
                { required: true, message: "Vui lòng nhập giá sản phẩm!" },
              ]}
            >
              <InputComponent
                value={stateProductDetails.price}
                onChange={handleOnChangeDetails}
                name="price"
              />
            </StyledForm.Item>
            <StyledForm.Item
              label="Description"
              name="description"
              rules={[
                { required: true, message: "Vui lòng nhập mô tả sản phẩm!" },
              ]}
            >
              <InputComponent
                value={stateProductDetails.description}
                onChange={handleOnChangeDetails}
                name="description"
              />
            </StyledForm.Item>
            <StyledForm.Item
              label="Rating"
              name="rating"
              rules={[
                { required: true, message: "Vui lòng nhập đánh giá sản phẩm!" },
              ]}
            >
              <InputComponent
                value={stateProductDetails.rating}
                onChange={handleOnChangeDetails}
                name="rating"
              />
            </StyledForm.Item>
            <StyledForm.Item
              label="Discount"
              name="discount"
              rules={[
                {
                  required: true,
                  message: "Vui lòng nhập discount của sản phẩm!",
                },
              ]}
            >
              <InputComponent
                value={stateProductDetails.discount}
                onChange={handleOnChangeDetails}
                name="discount"
              />
            </StyledForm.Item>
            <ImageFormItem>
              <StyledForm.Item
                label="Image"
                name="image"
                rules={[
                  {
                    required: true,
                    message: "Vui lòng chọn hình ảnh sản phẩm!",
                  },
                ]}
                getValueFromEvent={() => stateProductDetails.image}
              >
                <WrapperUploadFile
                  id="details-avatar"
                  onChange={handleOnchangeAvatarDetails}
                  fileList={detailsFileList}
                  maxCount={1}
                >
                  <Button>Select file</Button>
                  {stateProductDetails?.image && (
                    <img
                      src={stateProductDetails?.image}
                      style={{
                        height: "60px",
                        width: "60px",
                        borderRadius: "50%",
                        objectFit: "cover",
                      }}
                      alt="avatar"
                    />
                  )}
                </WrapperUploadFile>
              </StyledForm.Item>
            </ImageFormItem>
            <StyledForm.Item wrapperCol={{ offset: 20, span: 6 }}>
              <Button type="primary" htmlType="submit">
                Apply
              </Button>
            </StyledForm.Item>
          </StyledForm>
        </Loading>
      </DrawerComponent>

      <ModalComponent
        title="Xóa sản phẩm"
        open={isModalOpenDelete}
        onCancel={handleCancelDelete}
        onOk={handleDeleteProduct}
      >
        <Loading isPending={isPendingDeleted}>
          <div>Bạn chắc chắc muốn xóa sản phẩm này?</div>
        </Loading>
      </ModalComponent>
    </div>
  );
};

export default AdminProduct;

import React, { useEffect, useMemo, useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import {
  Button,
  Breadcrumb,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Divider,
  Drawer,
  Empty,
  Form,
  Grid,
  Input,
  Row,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  CheckCircleOutlined,
  CopyOutlined,
  EyeOutlined,
  FileSearchOutlined,
  ReloadOutlined,
  SearchOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { ResponsiveList } from "../../../components/ResponsiveList";

const { RangePicker } = DatePicker;
const { Text, Title } = Typography;
const { useBreakpoint } = Grid;

export type LogKind = "login" | "operation" | "sap" | "oa" | "image";

type LogRow = Record<string, unknown> & { id: number };
type DateRange = [Dayjs, Dayjs] | null;
type FilterValues = Record<string, unknown> & { dateRange?: DateRange };

interface LogPageProps {
  kind: LogKind;
}

const MOCK_ROWS: Record<LogKind, LogRow[]> = {
  login: [
    {
      id: 67980,
      loginAccount: "admin",
      loginUserName: "平台管理员",
      loginTime: "2026-12-19 12:44:58",
      loginIp: "10.10.33.161",
      deviceName: "Windows-Chrome",
      userType: 0,
      loginType: "0",
    },
  ],
  operation: [
    {
      id: 383801,
      title: "系统管理",
      disk: "MDM同步用户信息",
      businessType: 3,
      method: "UserRestController.createUserByMDM()",
      operatorType: 1,
      operName: "admin",
      operUrl: "/user/rest/createUserByMDM",
      operIp: "192.168.23.81",
      status: 0,
      operTime: "2026-12-18 21:04:52",
    },
  ],
  sap: [
    {
      id: 183221,
      interfaceCode: "getPlmPurchase",
      interfaceName: "PLM采购订单",
      callResult: 1,
      requestParams: "{\"startTime\":\"2026-12-18 00:00:00\"}",
      responseResult: "同步成功，共 0 条数据",
      operateTime: "2026-12-19 13:01:00",
    },
  ],
  oa: [
    {
      id: 1119,
      infCode: "招标定标OA回传",
      infName: "招标定标OA回传",
      infRequestParams: "{\"businessType\":\"ZBDB\"}",
      infResult: 1,
      infResponse: "{\"msg\":\"success\",\"state\":true}",
      infCallTime: "2026-12-16 14:48:35",
    },
  ],
  image: [
    {
      id: 3948,
      code: "POST_BILL",
      name: "付款申请同步接口",
      requestText: "{\"process_no\":\"FK2026121600001\"}",
      result: 1,
      responseText: "{\"return_code\":\"0000\",\"return_message\":\"调用成功\"}",
      createTime: "2026-12-16 14:41:29",
    },
  ],
};

const USER_TYPE: Record<string, string> = {
  "0": "系统用户",
  "1": "供应商",
  "2": "物流公司",
};

const BUSINESS_TYPE: Record<string, string> = {
  "1": "其他",
  "2": "新增",
  "3": "修改",
  "4": "删除",
  "5": "导入",
  "6": "导出",
};

const OPERATOR_TYPE: Record<string, string> = {
  "0": "其他",
  "1": "后台操作",
  "2": "移动操作",
};

const IMAGE_STATUS: Record<string, { label: string; color: string }> = {
  "0": { label: "失败", color: "error" },
  "1": { label: "成功", color: "success" },
  "2": { label: "重试成功", color: "processing" },
  "3": { label: "重试失败", color: "error" },
};

const titles: Record<LogKind, { title: string; endpoint: string }> = {
  login: { title: "登录日志", endpoint: "login" },
  operation: { title: "操作日志", endpoint: "operation" },
  sap: { title: "SAP 接口日志", endpoint: "sap" },
  oa: { title: "OA 接口日志", endpoint: "oa" },
  image: { title: "影像接口日志", endpoint: "image" },
};

function asText(value: unknown): string {
  if (value === null || value === undefined || value === "") return "-";
  return String(value);
}

function formatTime(value: unknown): string {
  if (!value) return "-";
  const parsed = dayjs(value as string);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD HH:mm:ss") : asText(value);
}

function codeText(value: unknown) {
  const text = asText(value);
  return text === "-" ? <Text type="secondary">-</Text> : <Text ellipsis={{ tooltip: text }}>{text}</Text>;
}

function statusTag(value: unknown, image = false) {
  const numeric = String(value ?? "");
  if (image) {
    const config = IMAGE_STATUS[numeric] || { label: "未知", color: "default" };
    return <Tag color={config.color}>{config.label}</Tag>;
  }
  return Number(value) === 1 ? (
    <Tag color="success" icon={<CheckCircleOutlined />}>成功</Tag>
  ) : (
    <Tag color="error" icon={<WarningOutlined />}>失败</Tag>
  );
}

function mockPage(kind: LogKind, page: number, pageSize: number) {
  const rows = MOCK_ROWS[kind];
  const start = (page - 1) * pageSize;
  return { data: rows.slice(start, start + pageSize), total: rows.length };
}

function defaultDateRange(kind: LogKind): [Dayjs, Dayjs] {
  const days = kind === "image" ? 3 : 7;
  return [dayjs().subtract(days, "day"), dayjs()];
}

function defaultDateQuery(kind: LogKind): Record<string, string> {
  const [start, end] = defaultDateRange(kind);
  return {
    startTime: start.format("YYYY-MM-DD"),
    endTime: end.format("YYYY-MM-DD"),
  };
}

function formatPayload(value: unknown): string {
  const text = asText(value);
  if (text === "-") return text;
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

export const LogPage: React.FC<LogPageProps> = ({ kind }) => {
  const config = titles[kind];
  const screens = useBreakpoint();
  const [form] = Form.useForm<FilterValues>();
  const [rows, setRows] = useState<LogRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [query, setQuery] = useState<Record<string, string>>(() => defaultDateQuery(kind));
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [detail, setDetail] = useState<LogRow | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [usingMock, setUsingMock] = useState(false);

  useEffect(() => {
    const range = defaultDateRange(kind);
    form.resetFields();
    form.setFieldsValue({ dateRange: range });
    setPage(1);
    setPageSize(10);
    setQuery(defaultDateQuery(kind));
    setDetail(null);
    setDetailLoading(false);
    setUsingMock(false);
  }, [form, kind]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    Object.entries(query).forEach(([key, value]) => {
      if (value !== "" && value !== "-1") params.set(key, value);
    });
    return params.toString();
  }, [page, pageSize, query]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("srm_token");
        const response = await fetch(`/api/logs/${config.endpoint}?${queryString}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = (await response.json()) as { data: LogRow[]; total: number };
        if (cancelled) return;
        setRows(json.data || []);
        setTotal(json.total || 0);
        setUsingMock(false);
      } catch {
        if (cancelled) return;
        const fallback = mockPage(kind, page, pageSize);
        setRows(fallback.data);
        setTotal(fallback.total);
        setUsingMock(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [config.endpoint, kind, page, pageSize, queryString, refreshKey]);

  const search = (values: FilterValues) => {
    const next: Record<string, string> = {};
    Object.entries(values).forEach(([key, value]) => {
      if (key === "dateRange" || value === undefined || value === null || value === "") return;
      next[key] = String(value);
    });
    const range = values.dateRange;
    if (range?.[0]) next.startTime = range[0].format("YYYY-MM-DD");
    if (range?.[1]) next.endTime = range[1].format("YYYY-MM-DD");
    if (!range?.[0] || !range?.[1]) {
      Object.assign(next, defaultDateQuery(kind));
    }
    setPage(1);
    setQuery(next);
  };

  const reset = () => {
    const range = defaultDateRange(kind);
    form.resetFields();
    form.setFieldsValue({ dateRange: range });
    setPage(1);
    setQuery(defaultDateQuery(kind));
  };

  const openDetail = async (row: LogRow) => {
    setDetail(row);
    setDetailLoading(true);
    try {
      const token = localStorage.getItem("srm_token");
      const response = await fetch(`/api/logs/${config.endpoint}/${row.id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const fullRow = (await response.json()) as LogRow;
      setDetail((current) => current?.id === row.id ? { ...current, ...fullRow } : current);
    } catch {
      setDetail(row);
    } finally {
      setDetailLoading(false);
    }
  };

  const columns = useMemo<ColumnsType<LogRow>>(() => {
    const action = {
      title: "操作",
      key: "action",
      fixed: "right" as const,
      width: 92,
      render: (_: unknown, row: LogRow) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => openDetail(row)}>
          查看
        </Button>
      ),
    };
    const time = (value: unknown) => <Text type="secondary">{formatTime(value)}</Text>;
    if (kind === "login") {
      return [
        { title: "登录账户", dataIndex: "loginAccount", width: 130 },
        { title: "用户名", dataIndex: "loginUserName", width: 160 },
        { title: "登录 / 注销时间", dataIndex: "loginTime", width: 180, render: time },
        { title: "登录 IP 地址", dataIndex: "loginIp", width: 150 },
        { title: "登录设备", dataIndex: "deviceName", width: 180 },
        { title: "用户类型", dataIndex: "userType", width: 110, render: (value) => USER_TYPE[String(value)] || "-" },
        { title: "登录状态", dataIndex: "loginType", width: 110, render: (value) => Number(value) === 1 ? <Tag>注销</Tag> : <Tag color="blue">登录</Tag> },
        action,
      ];
    }
    if (kind === "operation") {
      return [
        { title: "模块名称", dataIndex: "title", width: 140 },
        { title: "描述", dataIndex: "disk", width: 180, render: codeText },
        { title: "操作类型", dataIndex: "businessType", width: 100, render: (value) => BUSINESS_TYPE[String(value)] || "其他" },
        { title: "方法", dataIndex: "method", width: 260, render: codeText },
        { title: "操作类别", dataIndex: "operatorType", width: 110, render: (value) => OPERATOR_TYPE[String(value)] || "其他" },
        { title: "操作人", dataIndex: "operName", width: 120 },
        { title: "操作 IP", dataIndex: "operIp", width: 140 },
        { title: "状态", dataIndex: "status", width: 90, render: (value) => Number(value) === 0 ? <Tag color="success">正常</Tag> : <Tag color="error">异常</Tag> },
        { title: "操作时间", dataIndex: "operTime", width: 180, render: time },
        action,
      ];
    }
    if (kind === "sap") {
      return [
        { title: "接口编码", dataIndex: "interfaceCode", width: 170, render: codeText },
        { title: "接口名称", dataIndex: "interfaceName", width: 190 },
        { title: "请求参数", dataIndex: "requestParams", width: 280, render: codeText },
        { title: "调用结果", dataIndex: "callResult", width: 100, render: (value) => statusTag(value) },
        { title: "响应信息", dataIndex: "responseResult", width: 280, render: codeText },
        { title: "调用时间", dataIndex: "operateTime", width: 180, render: time },
        action,
      ];
    }
    if (kind === "oa") {
      return [
        { title: "接口编码", dataIndex: "infCode", width: 170, render: codeText },
        { title: "接口名称", dataIndex: "infName", width: 190 },
        { title: "请求参数", dataIndex: "infRequestParams", width: 280, render: codeText },
        { title: "调用结果", dataIndex: "infResult", width: 100, render: (value) => statusTag(value) },
        { title: "响应信息", dataIndex: "infResponse", width: 280, render: codeText },
        { title: "调用时间", dataIndex: "infCallTime", width: 180, render: time },
        action,
      ];
    }
    return [
      { title: "接口类型", dataIndex: "code", width: 150, render: codeText },
      { title: "接口名称", dataIndex: "name", width: 220 },
      { title: "状态", dataIndex: "result", width: 110, render: (value) => statusTag(value, true) },
      { title: "请求参数", dataIndex: "requestText", width: 280, render: codeText },
      { title: "返回结果", dataIndex: "responseText", width: 280, render: codeText },
      { title: "请求时间", dataIndex: "createTime", width: 180, render: time },
      action,
    ];
  }, [kind]);

  const renderFilters = () => {
    const range = <Form.Item name="dateRange" style={{ margin: 0 }}><RangePicker allowClear /></Form.Item>;
    if (kind === "login") {
      return <><Form.Item name="loginAccount" style={{ margin: 0 }}><Input placeholder="登录账户" /></Form.Item><Form.Item name="loginUserName" style={{ margin: 0 }}><Input placeholder="用户名" /></Form.Item><Form.Item name="loginIp" style={{ margin: 0 }}><Input placeholder="IP 地址" /></Form.Item>{range}</>;
    }
    if (kind === "operation") {
      return <><Form.Item name="title" style={{ margin: 0 }}><Input placeholder="模块名称" /></Form.Item><Form.Item name="businessType" style={{ margin: 0 }}><Select allowClear placeholder="操作类型" options={[{ value: 1, label: "其他" }, { value: 2, label: "新增" }, { value: 3, label: "修改" }, { value: 4, label: "删除" }, { value: 5, label: "导入" }, { value: 6, label: "导出" }]} /></Form.Item><Form.Item name="optUserName" style={{ margin: 0 }}><Input placeholder="操作人" /></Form.Item>{range}</>;
    }
    if (kind === "image") {
      return <><Form.Item name="billCode" style={{ margin: 0 }}><Input placeholder="流程编号 / 单据号" /></Form.Item><Form.Item name="successFlag" style={{ margin: 0 }}><Select allowClear placeholder="同步状态" options={[{ value: 0, label: "失败" }, { value: 1, label: "成功" }, { value: 2, label: "重试成功" }, { value: 3, label: "重试失败" }]} /></Form.Item>{range}</>;
    }
    return <><Form.Item name="infCode" style={{ margin: 0 }}><Input placeholder="接口编码" /></Form.Item><Form.Item name="infName" style={{ margin: 0 }}><Input placeholder="接口名称" /></Form.Item><Form.Item name="requestParams" style={{ margin: 0 }}><Input placeholder="请求参数关键字" /></Form.Item><Form.Item name={kind === "sap" ? "callResult" : "infResult"} style={{ margin: 0 }}><Select allowClear placeholder="调用结果" options={[{ value: 0, label: "失败" }, { value: 1, label: "成功" }]} /></Form.Item>{range}</>;
  };

  const renderMobileCard = (row: LogRow) => {
    let primary = "日志记录";
    let secondary = "";
    let time = "";
    let status: React.ReactNode = null;
    if (kind === "login") {
      primary = asText(row.loginAccount);
      secondary = `${asText(row.loginUserName)} · ${asText(row.loginIp)}`;
      time = formatTime(row.loginTime);
      status = Number(row.loginType) === 1 ? <Tag>注销</Tag> : <Tag color="blue">登录</Tag>;
    } else if (kind === "operation") {
      primary = asText(row.title);
      secondary = `${asText(row.operName)} · ${asText(row.operUrl)}`;
      time = formatTime(row.operTime);
      status = Number(row.status) === 0 ? <Tag color="success">正常</Tag> : <Tag color="error">异常</Tag>;
    } else if (kind === "sap") {
      primary = asText(row.interfaceName);
      secondary = asText(row.interfaceCode);
      time = formatTime(row.operateTime);
      status = statusTag(row.callResult);
    } else if (kind === "oa") {
      primary = asText(row.infName);
      secondary = asText(row.infCode);
      time = formatTime(row.infCallTime);
      status = statusTag(row.infResult);
    } else {
      primary = asText(row.name);
      secondary = asText(row.code);
      time = formatTime(row.createTime);
      status = statusTag(row.result, true);
    }
    return (
      <Card size="small" hoverable>
        <Row justify="space-between" align="middle" wrap={false}>
          <Text strong ellipsis style={{ maxWidth: "70%" }}>{primary}</Text>
          {status}
        </Row>
        <Text type="secondary" ellipsis style={{ display: "block", marginTop: 7 }}>{secondary}</Text>
        <Divider style={{ margin: "10px 0" }} />
        <Row justify="space-between" align="middle">
          <Text type="secondary" style={{ fontSize: 12 }}>{time}</Text>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => openDetail(row)}>查看</Button>
        </Row>
      </Card>
    );
  };

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Row justify="space-between" align="bottom" gutter={[16, 16]}>
        <Col>
          <Breadcrumb items={[{ title: "系统管理" }, { title: "日志管理" }, { title: config.title }]} />
          <Space align="center" size={10} style={{ marginTop: 10 }}>
            <Title level={3} style={{ margin: 0 }}>{config.title}</Title>
            <Tag bordered={false} color={usingMock ? "gold" : "blue"}>
              {usingMock ? "Mock 演示数据" : "直连 SRM"}
            </Tag>
          </Space>
        </Col>
        <Col>
          <Button icon={<ReloadOutlined />} onClick={() => setRefreshKey((value) => value + 1)}>刷新</Button>
        </Col>
      </Row>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: "0 4px 18px rgba(15, 23, 42, 0.04)" }}>
        <Form form={form} onFinish={search} initialValues={{ businessType: undefined }}>
          <Row gutter={[10, 10]} align="middle">
            <Col xs={24}>
              <Space wrap size={10}>
                {renderFilters()}
                <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>查询</Button>
                <Button onClick={reset}>重置</Button>
              </Space>
            </Col>
          </Row>
        </Form>
      </Card>

      <Card
        bordered={false}
        title={<Space><FileSearchOutlined style={{ color: "#2563eb" }} /><span>{config.title}</span><Tag color="blue" bordered={false}>{total} 条</Tag></Space>}
        style={{ borderRadius: 12, boxShadow: "0 4px 18px rgba(15, 23, 42, 0.04)" }}
      >
        <Spin spinning={loading}>
          {rows.length === 0 && !loading ? <Empty description="暂无日志记录" style={{ padding: "48px 0" }} /> : <ResponsiveList<LogRow>
            dataSource={rows}
            columns={columns}
            renderMobileCard={renderMobileCard}
            pagination={{
              current: page,
              pageSize,
              total,
              onChange: (nextPage, nextPageSize) => {
                setPage(nextPage);
                setPageSize(nextPageSize);
              },
            }}
          />}
        </Spin>
      </Card>

      <Drawer title={<Space><FileSearchOutlined /><span>{config.title}详情</span></Space>} open={!!detail} onClose={() => setDetail(null)} width={screens.xl ? 860 : screens.md ? 680 : "100%"} destroyOnClose>
        <Spin spinning={detailLoading}>
          {detail && <LogDetail kind={kind} row={detail} />}
        </Spin>
      </Drawer>
    </Space>
  );
};

const LogDetail: React.FC<{ kind: LogKind; row: LogRow }> = ({ kind, row }) => {
  const fields: Record<LogKind, Array<[string, string]>> = {
    login: [["登录账户", "loginAccount"], ["用户名", "loginUserName"], ["登录时间", "loginTime"], ["登录 IP", "loginIp"], ["登录设备", "deviceName"], ["用户代理", "userAgent"], ["用户类型", "userType"], ["登录状态", "loginType"]],
    operation: [["模块名称", "title"], ["描述", "disk"], ["操作类型", "businessType"], ["操作方法", "method"], ["操作类别", "operatorType"], ["操作人", "operName"], ["请求路径", "operUrl"], ["操作 IP", "operIp"], ["状态", "status"], ["操作时间", "operTime"]],
    sap: [["接口编码", "interfaceCode"], ["接口名称", "interfaceName"], ["调用结果", "callResult"], ["调用人", "operateUser"], ["调用时间", "operateTime"]],
    oa: [["接口编码", "infCode"], ["接口名称", "infName"], ["调用结果", "infResult"], ["调用人", "infCallUser"], ["调用时间", "infCallTime"]],
    image: [["接口类型", "code"], ["接口名称", "name"], ["状态", "result"], ["创建人", "createUser"], ["请求时间", "createTime"]],
  };
  const formatField = (key: string, value: unknown) => {
    if (key.toLowerCase().includes("time")) return formatTime(value);
    if (["callResult", "infResult"].includes(key)) return Number(value) === 1 ? "成功" : "失败";
    if (key === "result") return IMAGE_STATUS[String(value)]?.label || asText(value);
    if (key === "businessType") return BUSINESS_TYPE[String(value)] || asText(value);
    if (key === "operatorType") return OPERATOR_TYPE[String(value)] || asText(value);
    if (key === "status") return Number(value) === 0 ? "正常" : "异常";
    if (key === "userType") return USER_TYPE[String(value)] || asText(value);
    if (key === "loginType") return Number(value) === 1 ? "注销" : "登录";
    return asText(value);
  };
  const payloadKeys = kind === "sap" ? ["requestParams", "responseResult"] : kind === "oa" ? ["infRequestParams", "infResponse"] : kind === "image" ? ["requestText", "responseText"] : kind === "operation" ? ["operParam", "jsonResult", "errorMsg"] : [];
  const copyPayload = async (key: string) => {
    const value = formatPayload(row[key]);
    try {
      if (!navigator.clipboard) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(value);
      message.success("报文已复制");
    } catch {
      message.error("复制失败，请手动选择报文");
    }
  };
  return <Space direction="vertical" size={18} style={{ width: "100%" }}>
    <Descriptions bordered size="small" column={{ xs: 1, sm: 2 }}>
      {fields[kind].map(([label, key]) => <Descriptions.Item key={key} label={label}>{formatField(key, row[key])}</Descriptions.Item>)}
    </Descriptions>
    {payloadKeys.map((key) => <Card key={key} size="small" title={key === "errorMsg" ? "错误信息" : key.toLowerCase().includes("request") || key === "operParam" ? "请求参数" : "返回结果"} extra={<Button type="text" size="small" icon={<CopyOutlined />} onClick={() => copyPayload(key)}>复制</Button>}>
      <pre style={{ margin: 0, maxHeight: 360, overflow: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace", fontSize: 12, lineHeight: 1.7 }}>{formatPayload(row[key])}</pre>
    </Card>)}
  </Space>;
};

export default LogPage;

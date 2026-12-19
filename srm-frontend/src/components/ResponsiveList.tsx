import React from "react";
import { Card, Empty, Grid, List, Pagination, Spin, Table } from "antd";
import type { TableProps } from "antd";

const { useBreakpoint } = Grid;

export interface ResponsiveListProps<T extends { id?: React.Key }> {
  dataSource: T[];
  loading?: boolean;
  columns: TableProps<T>["columns"];
  rowKey?: string;
  rowSelection?: TableProps<T>["rowSelection"];
  onRow?: TableProps<T>["onRow"];
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
  /** 手机端（<768px，企微 H5）每条记录的卡片渲染器 */
  renderMobileCard: (record: T) => React.ReactNode;
}

/**
 * 通用自适应列表容器：
 * - PC 宽屏（>= 768px）：标准 Ant Design 5 Table（支持横向滚动）
 * - 企微 H5 窄屏（< 768px）：自动切换为移动端信息卡片流
 */
export function ResponsiveList<T extends { id?: React.Key }>({
  dataSource,
  loading,
  columns,
  rowKey = "id",
  rowSelection,
  onRow,
  pagination,
  renderMobileCard,
}: ResponsiveListProps<T>) {
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  if (!isMobile) {
    return (
      <Table<T>
        rowKey={rowKey}
        dataSource={dataSource}
        columns={columns}
        rowSelection={rowSelection}
        onRow={onRow}
        loading={loading}
        scroll={{ x: "max-content" }}
        size="middle"
        pagination={
          pagination
            ? {
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: pagination.total,
                showSizeChanger: true,
                showTotal: (t) => `共 ${t} 条`,
                onChange: pagination.onChange,
              }
            : false
        }
      />
    );
  }

  return (
    <Spin spinning={!!loading}>
      {dataSource.length === 0 ? (
        <Card>
          <Empty description="暂无数据" />
        </Card>
      ) : (
        <List
          dataSource={dataSource}
          renderItem={(item) => (
            <div style={{ marginBottom: 12 }}>{renderMobileCard(item)}</div>
          )}
        />
      )}
      {pagination && pagination.total > 0 && (
        <div style={{ textAlign: "center", marginTop: 12, paddingBottom: 16 }}>
          <Pagination
            simple
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onChange={pagination.onChange}
          />
        </div>
      )}
    </Spin>
  );
}

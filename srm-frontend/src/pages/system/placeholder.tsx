import React from "react";
import { useParams } from "react-router-dom";
import { Breadcrumb, Card, Descriptions, Empty, Space, Tag, Typography } from "antd";
import { findSystemMenuById } from "../../config/systemMenus";

const { Title, Text } = Typography;

/**
 * 系统管理子菜单占位页：
 * 菜单树已从 SRM 测试库固化至前端，具体业务页面暂未实现，后期按需逐个替换对应路由组件。
 */
export const SystemPlaceholderPage: React.FC = () => {
  const { menuId } = useParams<{ menuId: string }>();
  const menu = findSystemMenuById(menuId);

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      {menu && (
        <Breadcrumb
          items={menu.breadcrumb.map((label) => ({ title: label }))}
        />
      )}

      <Card>
        <Space direction="vertical" size={16} style={{ width: "100%" }}>
          <Space align="center" wrap>
            <Title level={4} style={{ margin: 0 }}>
              {menu?.name ?? "系统管理页面"}
            </Title>
            <Tag color="blue">菜单骨架已就绪</Tag>
            <Tag color="orange">业务页面待迁移</Tag>
          </Space>

          <Descriptions bordered size="small" column={{ xs: 1, sm: 2 }}>
            <Descriptions.Item label="老 SRM 资源 ID">
              <Text code>{menu?.id ?? menuId ?? "-"}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="权限编码 (reskey)">
              <Text code>{menu?.reskey ?? "-"}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="原系统页面路径 (resurl)" span={2}>
              <Text code>{menu?.legacyUrl ?? "（目录节点或未配置）"}</Text>
            </Descriptions.Item>
          </Descriptions>

          <Empty
            style={{ padding: "32px 0" }}
            description={
              <Text type="secondary">
                该功能页面暂未实现，后期迁移时只需在路由中将{" "}
                <Text code>/system/{menuId}</Text> 替换为具体业务组件即可。
              </Text>
            }
          />
        </Space>
      </Card>
    </Space>
  );
};

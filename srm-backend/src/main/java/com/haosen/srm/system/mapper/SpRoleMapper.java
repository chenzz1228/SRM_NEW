package com.haosen.srm.system.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.haosen.srm.system.entity.SpRole;
import com.haosen.srm.system.dto.ButtonSaveItem;
import com.haosen.srm.system.vo.ButtonItemVo;
import com.haosen.srm.system.vo.PermissionResourceVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface SpRoleMapper extends BaseMapper<SpRole> {

    List<PermissionResourceVo> selectResources(@Param("menuType") int menuType);

    List<ButtonItemVo> selectButtons();

    List<Long> selectSelectedResources(@Param("roleId") Long roleId);

    List<Long> selectSelectedButtons(@Param("roleId") Long roleId);

    int updateRoleBasic(@Param("id") Long id, @Param("description") String description,
                        @Param("remark") String remark);

    int updateSupplierPermission(@Param("id") Long id, @Param("supplierGenre") String supplierGenre,
                                 @Param("orgCodeGmp") String orgCodeGmp, @Param("orgCode") String orgCode,
                                 @Param("marketing") String marketing);

    int deleteRoleResourcesByMenuType(@Param("roleId") Long roleId, @Param("menuType") int menuType);

    int deleteRoleButtons(@Param("roleId") Long roleId);

    int batchInsertRoleResources(@Param("roleId") Long roleId, @Param("resourceIds") List<Long> resourceIds);

    int batchInsertRoleButtons(@Param("roleId") Long roleId, @Param("buttons") List<ButtonSaveItem> buttons);

    int deleteRoleResourceLinks(@Param("roleId") Long roleId);
}

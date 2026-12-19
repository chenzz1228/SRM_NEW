package com.haosen.srm.system.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.haosen.srm.system.entity.SpOrg;
import com.haosen.srm.system.vo.OrgTreeNodeVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface OrgMapper extends BaseMapper<SpOrg> {

    List<OrgTreeNodeVo> selectOrgList(
        @Param("keyword") String keyword,
        @Param("orgCity") String orgCity,
        @Param("state") String state
    );

    SpOrg selectOrgById(@Param("orgId") Long orgId);

    long countOrgCode(@Param("orgCode") String orgCode, @Param("excludeId") Long excludeId);

    long countChildren(@Param("orgId") Long orgId);

    int insertOrg(SpOrg org);

    int updateOrg(SpOrg org);

    int disableOrg(@Param("orgId") Long orgId);
}
